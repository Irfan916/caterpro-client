"use server";

import { revalidatePath } from "next/cache";
import {
  acceptBooking, addFavorite, advanceEventStatus, ApiError, cancelBooking,
  createBooking, createCategory, createCheckoutSession, createManagerPackage,
  createReview, deleteAdminPackage, deleteCategory, deleteManagerPackage,
  rejectBooking, removeFavorite, setManagerActive, updateAdminPackage,
  updateCategory, updateManagerPackage, updateProfile, updateUserRole,
  verifyPayment, type ProfilePayload,
} from "@/lib/api";
import type { BookingPayload, PackagePayload, Role } from "@/types";

export interface ActionResult {
  ok: boolean;
  message: string;
  url?: string;
  bookingId?: string;
  packageId?: string;
}

function failure(error: unknown): ActionResult {
  if (error instanceof ApiError) return { ok: false, message: error.message };
  return { ok: false, message: "Something went wrong. Please try again." };
}

function revalidatePackages(id?: string) {
  revalidatePath("/");
  revalidatePath("/packages");
  if (id) revalidatePath(`/packages/${id}`);
  revalidatePath("/dashboard/manager/packages");
  revalidatePath("/dashboard/admin/packages");
}

// ---------- Favorites ----------

export async function addFavoriteAction(packageId: string): Promise<ActionResult> {
  try {
    const r = await addFavorite(packageId);
    revalidatePath("/dashboard/customer/favorites");
    return { ok: true, message: r.message || "Saved to your favorites." };
  } catch (e) { return failure(e); }
}

export async function removeFavoriteAction(packageId: string): Promise<ActionResult> {
  try {
    const r = await removeFavorite(packageId);
    revalidatePath("/dashboard/customer/favorites");
    return { ok: true, message: r.message || "Removed from favorites." };
  } catch (e) { return failure(e); }
}

// ---------- Booking (pay AFTER the event — no checkout here) ----------

export async function createBookingAction(payload: BookingPayload): Promise<ActionResult> {
  try {
    const r = await createBooking(payload);
    revalidatePath("/dashboard/customer/bookings");
    revalidatePath("/dashboard/customer");
    return {
      ok: true,
      bookingId: r.booking._id,
      message: r.message || "Booking request sent! The caterer will confirm soon. You pay after your event.",
    };
  } catch (e) { return failure(e); }
}

export async function cancelBookingAction(id: string): Promise<ActionResult> {
  try {
    const r = await cancelBooking(id);
    revalidatePath("/dashboard/customer/bookings");
    revalidatePath(`/dashboard/customer/bookings/${id}`);
    return { ok: true, message: r.message || "Booking cancelled." };
  } catch (e) { return failure(e); }
}

// ---------- Payment (only after completion; server enforces) ----------

export async function payNowAction(bookingId: string): Promise<ActionResult> {
  try {
    const { url } = await createCheckoutSession(bookingId);
    return { ok: true, message: "Redirecting to secure payment…", url, bookingId };
  } catch (e) { return failure(e); }
}

export async function verifyPaymentAction(sessionId: string): Promise<ActionResult> {
  try {
    const r = await verifyPayment(sessionId);
    revalidatePath("/dashboard/customer/bookings");
    revalidatePath("/dashboard/customer/payments");
    return { ok: true, message: r.message, bookingId: r.booking._id };
  } catch (e) { return failure(e); }
}

export async function createReviewAction(
  bookingId: string, rating: number, comment: string,
): Promise<ActionResult> {
  try {
    const r = await createReview({ bookingId, rating, comment });
    revalidatePath("/");
    revalidatePath(`/dashboard/customer/bookings/${bookingId}`);
    return { ok: true, message: r.message || "Thank you! Your review is on the board." };
  } catch (e) { return failure(e); }
}

// ---------- Manager packages ----------

export async function createPackageAction(payload: PackagePayload): Promise<ActionResult> {
  try {
    const r = await createManagerPackage(payload);
    revalidatePackages(r.package?._id);
    return { ok: true, message: r.message || "Package published. Hungry guests, incoming!", packageId: r.package?._id };
  } catch (e) { return failure(e); }
}

export async function updatePackageAction(id: string, payload: PackagePayload): Promise<ActionResult> {
  try {
    const r = await updateManagerPackage(id, payload);
    revalidatePackages(id);
    return { ok: true, message: r.message || "Package updated.", packageId: id };
  } catch (e) { return failure(e); }
}

export async function deletePackageAction(id: string): Promise<ActionResult> {
  try {
    const r = await deleteManagerPackage(id);
    revalidatePackages(id);
    return { ok: true, message: r.message || "Package deleted." };
  } catch (e) { return failure(e); }
}

// ---------- Manager bookings / events ----------

export async function acceptBookingAction(id: string): Promise<ActionResult> {
  try {
    const r = await acceptBooking(id);
    revalidatePath("/dashboard/manager/bookings");
    revalidatePath("/dashboard/manager/events");
    return { ok: true, message: r.message || "Booking confirmed. Time to sharpen the knives." };
  } catch (e) { return failure(e); }
}

export async function rejectBookingAction(id: string): Promise<ActionResult> {
  try {
    const r = await rejectBooking(id);
    revalidatePath("/dashboard/manager/bookings");
    return { ok: true, message: r.message || "Booking request rejected." };
  } catch (e) { return failure(e); }
}

export async function advanceEventAction(id: string, status: string): Promise<ActionResult> {
  try {
    const r = await advanceEventStatus(id, status);
    revalidatePath("/dashboard/manager/events");
    revalidatePath("/dashboard/manager");
    return { ok: true, message: r.message || `Event moved to ${status}.` };
  } catch (e) { return failure(e); }
}

// ---------- Profile ----------

export async function updateProfileAction(payload: ProfilePayload): Promise<ActionResult> {
  try {
    const r = await updateProfile(payload);
    revalidatePath("/dashboard/customer/profile");
    revalidatePath("/dashboard/manager/profile");
    revalidatePath("/dashboard/admin/profile");
    return { ok: true, message: r.message || "Profile saved." };
  } catch (e) { return failure(e); }
}

// ---------- Admin ----------

export async function setManagerActiveAction(id: string, isActive: boolean): Promise<ActionResult> {
  try {
    const r = await setManagerActive(id, isActive);
    revalidatePath("/dashboard/admin/managers");
    return { ok: true, message: r.message || (isActive ? "Manager activated." : "Manager deactivated.") };
  } catch (e) { return failure(e); }
}

export async function updateUserRoleAction(id: string, role: Role): Promise<ActionResult> {
  try {
    const r = await updateUserRole(id, role);
    revalidatePath("/dashboard/admin/customers");
    revalidatePath("/dashboard/admin/managers");
    return { ok: true, message: r.message || `Role updated to ${role}.` };
  } catch (e) { return failure(e); }
}

export async function adminUpdatePackageAction(
  id: string, payload: Partial<PackagePayload>,
): Promise<ActionResult> {
  try {
    const r = await updateAdminPackage(id, payload);
    revalidatePackages(id);
    return { ok: true, message: r.message || "Package updated.", packageId: id };
  } catch (e) { return failure(e); }
}

export async function adminDeletePackageAction(id: string): Promise<ActionResult> {
  try {
    const r = await deleteAdminPackage(id);
    revalidatePackages(id);
    return { ok: true, message: r.message || "Package deleted." };
  } catch (e) { return failure(e); }
}

export async function createCategoryAction(payload: { name: string; description: string; image?: string }): Promise<ActionResult> {
  try {
    const r = await createCategory(payload);
    revalidatePath("/dashboard/admin/categories");
    revalidatePath("/");
    return { ok: true, message: r.message || "Category added to the menu board." };
  } catch (e) { return failure(e); }
}

export async function updateCategoryAction(
  id: string, payload: { name: string; description: string; image?: string },
): Promise<ActionResult> {
  try {
    const r = await updateCategory(id, payload);
    revalidatePath("/dashboard/admin/categories");
    revalidatePath("/");
    return { ok: true, message: r.message || "Category updated." };
  } catch (e) { return failure(e); }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    const r = await deleteCategory(id);
    revalidatePath("/dashboard/admin/categories");
    revalidatePath("/");
    return { ok: true, message: r.message || "Category deleted." };
  } catch (e) { return failure(e); }
}
