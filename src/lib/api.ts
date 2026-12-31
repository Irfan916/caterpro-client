import "server-only";
import { headers } from "next/headers";
import { getAuth, isTopologyError, resetAuth } from "@/lib/auth";
import { env } from "@/lib/env";
import type {
  AdminOverview, AppUser, Booking, BookingPayload, Category, CateringPackage,
  CustomerOverview, Favorite, ManagerOverview, PackageList, PackagePayload,
  Payment, Review, Role, SiteStats,
} from "@/types";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${env.apiUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(503, "Could not reach the CaterPro kitchen server. Please try again in a moment.");
  }
  const data = (await response.json().catch(() => null)) as { message?: string } | T | null;
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && data.message
        ? String(data.message)
        : "Something went wrong. Please try again.";
    throw new ApiError(response.status, message);
  }
  return data as T;
}

/** Short-lived JWT issued by BetterAuth; Express verifies it via JWKS. */
export async function getApiToken(): Promise<string> {
  const requestHeaders = await headers();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await getAuth().api.getToken({ headers: requestHeaders });
      if (!result?.token) throw new ApiError(401, "Please log in to continue.");
      return result.token;
    } catch (error) {
      // Dead Mongo topology: rebuild the client and retry once instead
      // of failing every dashboard data call until a redeploy.
      if (attempt === 0 && isTopologyError(error)) {
        resetAuth();
        continue;
      }
      throw error;
    }
  }
  throw new ApiError(401, "Please log in to continue.");
}

async function authed<T>(path: string, init: RequestInit = {}): Promise<T> {
  return request<T>(path, init, await getApiToken());
}

/** Accept either a bare array or `{ key: [...] }` from list endpoints. */
function unwrapList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object") {
    const value = (data as Record<string, unknown>)[key];
    if (Array.isArray(value)) return value as T[];
  }
  return [];
}

function qs(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const s = query.toString();
  return s ? `?${s}` : "";
}

// ---------- Public ----------

export interface PackageQuery {
  search?: string; category?: string; minPrice?: string; maxPrice?: string;
  sort?: string; page?: string; limit?: string; featured?: string;
}

export async function getPackages(params: PackageQuery = {}): Promise<PackageList> {
  const data = await request<PackageList | CateringPackage[]>(`/api/packages${qs({ ...params })}`);
  if (Array.isArray(data)) return { packages: data, total: data.length, page: 1, totalPages: 1 };
  return {
    packages: data.packages ?? [],
    total: data.total ?? data.packages?.length ?? 0,
    page: data.page ?? 1,
    totalPages: data.totalPages ?? 1,
  };
}

export async function getPackageById(id: string): Promise<CateringPackage | null> {
  try {
    const data = await request<CateringPackage | { package: CateringPackage }>(
      `/api/packages/${encodeURIComponent(id)}`,
    );
    return "package" in data && data.package ? data.package : (data as CateringPackage);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
}

export async function getCategories(): Promise<Category[]> {
  return unwrapList<Category>(await request("/api/categories"), "categories");
}

export async function getReviews(): Promise<Review[]> {
  return unwrapList<Review>(await request("/api/reviews"), "reviews");
}

export function getStats(): Promise<SiteStats> {
  return request<SiteStats>("/api/stats");
}

// ---------- Profile (shared) ----------

export interface ProfilePayload {
  name?: string; phone?: string; address?: string; image?: string;
  businessName?: string; businessDescription?: string; businessImage?: string;
  contactNumber?: string; businessAddress?: string;
}

export async function getProfile(): Promise<AppUser> {
  const data = await authed<AppUser | { user: AppUser }>("/api/profile");
  return "user" in data && data.user ? data.user : (data as AppUser);
}

export function updateProfile(payload: ProfilePayload) {
  return authed<{ message?: string; user?: AppUser }>("/api/profile", {
    method: "PATCH", body: JSON.stringify(payload),
  });
}

// ---------- Customer ----------

export function getCustomerOverview(): Promise<CustomerOverview> {
  return authed<CustomerOverview>("/api/customer/overview");
}

export function createBooking(payload: BookingPayload) {
  return authed<{ message?: string; booking: Booking }>("/api/bookings", {
    method: "POST", body: JSON.stringify(payload),
  });
}

export async function getMyBookings(): Promise<Booking[]> {
  return unwrapList<Booking>(await authed("/api/my-bookings"), "bookings");
}

export async function getMyBooking(id: string): Promise<Booking | null> {
  try {
    const data = await authed<Booking | { booking: Booking }>(`/api/my-bookings/${encodeURIComponent(id)}`);
    return "booking" in data && data.booking ? data.booking : (data as Booking);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function cancelBooking(id: string) {
  return authed<{ message?: string; booking?: Booking }>(
    `/api/my-bookings/${encodeURIComponent(id)}/cancel`, { method: "PATCH" },
  );
}

export function createCheckoutSession(bookingId: string) {
  return authed<{ url: string }>("/api/payments/create-checkout-session", {
    method: "POST", body: JSON.stringify({ bookingId }),
  });
}

export function verifyPayment(sessionId: string) {
  return authed<{ message: string; booking: Booking; payment: Payment }>("/api/payments/verify", {
    method: "POST", body: JSON.stringify({ sessionId }),
  });
}

export async function getMyPayments(): Promise<Payment[]> {
  return unwrapList<Payment>(await authed("/api/my-payments"), "payments");
}

export function createReview(payload: { bookingId: string; rating: number; comment: string }) {
  return authed<{ message?: string }>("/api/reviews", {
    method: "POST", body: JSON.stringify(payload),
  });
}

export async function getFavorites(): Promise<Favorite[]> {
  return unwrapList<Favorite>(await authed("/api/favorites"), "favorites");
}

export function addFavorite(packageId: string) {
  return authed<{ message?: string }>("/api/favorites", {
    method: "POST", body: JSON.stringify({ packageId }),
  });
}

export function removeFavorite(packageId: string) {
  return authed<{ message?: string }>(`/api/favorites/${encodeURIComponent(packageId)}`, {
    method: "DELETE",
  });
}

// ---------- Manager ----------

export function getManagerOverview(): Promise<ManagerOverview> {
  return authed<ManagerOverview>("/api/manager/overview");
}

export async function getManagerPackages(): Promise<CateringPackage[]> {
  return unwrapList<CateringPackage>(await authed("/api/manager/packages"), "packages");
}

export function createManagerPackage(payload: PackagePayload) {
  return authed<{ message?: string; package: CateringPackage }>("/api/manager/packages", {
    method: "POST", body: JSON.stringify(payload),
  });
}

export function updateManagerPackage(id: string, payload: Partial<PackagePayload>) {
  return authed<{ message?: string; package?: CateringPackage }>(
    `/api/manager/packages/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export function deleteManagerPackage(id: string) {
  return authed<{ message?: string }>(`/api/manager/packages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function getManagerBookings(status?: string): Promise<Booking[]> {
  return unwrapList<Booking>(await authed(`/api/manager/bookings${qs({ status })}`), "bookings");
}

export function acceptBooking(id: string) {
  return authed<{ message?: string }>(`/api/manager/bookings/${encodeURIComponent(id)}/accept`, { method: "PATCH" });
}

export function rejectBooking(id: string) {
  return authed<{ message?: string }>(`/api/manager/bookings/${encodeURIComponent(id)}/reject`, { method: "PATCH" });
}

export async function getManagerEvents(): Promise<Booking[]> {
  const data = await authed("/api/manager/events");
  const events = unwrapList<Booking>(data, "events");
  return events.length ? events : unwrapList<Booking>(data, "bookings");
}

export function advanceEventStatus(id: string, status: string) {
  return authed<{ message?: string; booking?: Booking }>(
    `/api/manager/events/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
}

export interface ManagerPayments {
  payments: Payment[];
  totalRevenue: number;
  awaitingPayment: Booking[];
}

export async function getManagerPayments(): Promise<ManagerPayments> {
  const data = await authed<Partial<ManagerPayments>>("/api/manager/payments");
  return {
    payments: data.payments ?? [],
    totalRevenue: data.totalRevenue ?? 0,
    awaitingPayment: data.awaitingPayment ?? [],
  };
}

// ---------- Admin ----------

export function getAdminOverview(): Promise<AdminOverview> {
  return authed<AdminOverview>("/api/admin/overview");
}

export async function getAdminManagers(): Promise<AppUser[]> {
  const data = await authed("/api/admin/managers");
  const managers = unwrapList<AppUser>(data, "managers");
  return managers.length ? managers : unwrapList<AppUser>(data, "users");
}

export function setManagerActive(id: string, isActive: boolean) {
  return authed<{ message?: string }>(`/api/admin/managers/${encodeURIComponent(id)}/active`, {
    method: "PATCH", body: JSON.stringify({ isActive }),
  });
}

export async function getAdminCustomers(search?: string): Promise<AppUser[]> {
  const data = await authed(`/api/admin/customers${qs({ search })}`);
  const customers = unwrapList<AppUser>(data, "customers");
  return customers.length ? customers : unwrapList<AppUser>(data, "users");
}

export function updateUserRole(id: string, role: Role) {
  return authed<{ message?: string }>(`/api/admin/users/${encodeURIComponent(id)}/role`, {
    method: "PATCH", body: JSON.stringify({ role }),
  });
}

export async function getAdminPackages(params: { search?: string; category?: string } = {}): Promise<CateringPackage[]> {
  return unwrapList<CateringPackage>(await authed(`/api/admin/packages${qs(params)}`), "packages");
}

export function updateAdminPackage(id: string, payload: Partial<PackagePayload>) {
  return authed<{ message?: string; package?: CateringPackage }>(
    `/api/admin/packages/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export function deleteAdminPackage(id: string) {
  return authed<{ message?: string }>(`/api/admin/packages/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function createCategory(payload: { name: string; description: string; image?: string }) {
  return authed<{ message?: string; category?: Category }>("/api/admin/categories", {
    method: "POST", body: JSON.stringify(payload),
  });
}

export function updateCategory(id: string, payload: { name: string; description: string; image?: string }) {
  return authed<{ message?: string; category?: Category }>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export function deleteCategory(id: string) {
  return authed<{ message?: string }>(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export interface AdminBookingFilters {
  search?: string; manager?: string; date?: string;
  paymentStatus?: string; bookingStatus?: string;
}

export async function getAdminBookings(filters: AdminBookingFilters = {}): Promise<Booking[]> {
  return unwrapList<Booking>(await authed(`/api/admin/bookings${qs({ ...filters })}`), "bookings");
}

export async function getAdminTransactions(status?: string): Promise<{ payments: Payment[]; totalRevenue: number }> {
  const data = await authed<{ payments?: Payment[]; transactions?: Payment[]; totalRevenue?: number }>(
    `/api/admin/transactions${qs({ status })}`,
  );
  return { payments: data.payments ?? data.transactions ?? [], totalRevenue: data.totalRevenue ?? 0 };
}
