export type Role = "customer" | "manager" | "admin";
export type BookingStatus =
  | "pending" | "confirmed" | "preparation" | "in-progress"
  | "completed" | "rejected" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface MenuItem {
  name: string;
  image?: string;
  description: string;
  foodCategory: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image?: string;
  createdAt?: string;
}

export interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  categoryId?: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  isVisible: boolean;
  featured: boolean;
  managerEmail: string;
  managerName?: string;
  businessName?: string;
  createdAt?: string;
}

export interface PackageList {
  packages: CateringPackage[];
  total: number;
  page: number;
  totalPages: number;
}

export interface Booking {
  _id: string;
  packageId: string;
  packageName: string;
  packageImage?: string;
  pricePerPerson: number;
  menuItems: MenuItem[];
  category?: string;
  customerEmail: string;
  customerName?: string;
  customerPhone?: string;
  managerEmail: string;
  businessName?: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  stripeSessionId?: string;
  statusHistory?: { status: string; at: string }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Payment {
  _id: string;
  bookingId: string;
  customerEmail: string;
  customerName?: string;
  managerEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  method: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt?: string;
}

export interface Review {
  _id?: string;
  customerName?: string;
  name?: string;
  customerImage?: string;
  image?: string;
  rating: number;
  comment: string;
  packageId?: string;
  packageName?: string;
  createdAt?: string;
}

export interface AppUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role | string;
  phone?: string | null;
  address?: string | null;
  isActive?: boolean;
  businessName?: string | null;
  businessDescription?: string | null;
  businessImage?: string | null;
  contactNumber?: string | null;
  businessAddress?: string | null;
  packageCount?: number;
  bookingCount?: number;
  packagesCount?: number;
  bookingsCount?: number;
  createdAt?: string;
}

export interface Favorite {
  _id?: string;
  packageId: string;
  customerEmail?: string;
  package?: CateringPackage;
  // Some responses flatten the package snapshot onto the favorite itself.
  name?: string;
  image?: string;
  category?: string;
  pricePerPerson?: number;
  minGuests?: number;
  description?: string;
  createdAt?: string;
}

export interface SiteStats {
  totalPackages: number;
  totalManagers: number;
  totalCustomers: number;
  totalBookings: number;
  completedEvents: number;
}

export interface CustomerOverview {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalPaid: number;
  recentBookings: Booking[];
}

export interface MonthlyRevenue { month: string; revenue: number }
export interface StatusCount { status: string; count: number }
export interface PopularPackage { packageName: string; bookings: number }

export interface ManagerOverview {
  totalPackages: number;
  totalRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalRevenue: number;
  awaitingPayment: number;
  awaitingPaymentAmount: number;
  successfulTransactions: number;
  monthlyRevenue: MonthlyRevenue[];
  statusDistribution: StatusCount[];
  popularPackages: PopularPackage[];
}

export interface AdminOverview {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  completedEvents: number;
  totalRevenue: number;
  awaitingPayment: number;
  monthlyRevenue: MonthlyRevenue[];
  statusDistribution: StatusCount[];
  popularPackages: PopularPackage[];
  bookingsPerManager: { managerEmail: string; bookings: number; revenue: number }[];
}

export interface PackagePayload {
  name: string;
  description: string;
  category: string;
  categoryId?: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  isVisible?: boolean;
  featured?: boolean;
}

export interface BookingPayload {
  packageId: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  customerPhone?: string;
}

export const FOOD_CATEGORIES = [
  "Appetizer", "Main Course", "Dessert", "Beverage", "Salad & Sides", "Snacks",
] as const;

export const EVENT_TYPES = [
  "Wedding", "Birthday", "Corporate Event", "Family Gathering",
  "Outdoor / Picnic", "Office Lunch", "Holud / Mehndi", "Other",
] as const;

export const FALLBACK_CATEGORIES: Category[] = [
  { _id: "wedding", name: "Wedding", description: "Kacchi, roast, borhani — the full biye-bari spread, served hot." },
  { _id: "corporate", name: "Corporate", description: "Office lunches and conferences that start on time, every time." },
  { _id: "birthday", name: "Birthday", description: "From a child's 5th to abbu's 60th — cake optional, biryani not." },
  { _id: "outdoor", name: "Outdoor", description: "Picnics and rooftop evenings; we bring the chula, you bring people." },
  { _id: "family", name: "Family Gathering", description: "Eid adda, housewarmings, and Sunday lunches that feel like home." },
];
