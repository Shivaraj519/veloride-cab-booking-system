export type UserRole = 'CUSTOMER' | 'DRIVER' | 'ADMIN';
export type VehicleCategory = 'BIKE' | 'AUTO' | 'CAB';
export type VehicleSubType = 'BIKE' | 'AUTO' | 'MINI' | 'SEDAN' | 'SUV';
export type PaymentMethod = 'CASH' | 'UPI' | 'ONLINE';
export type BookingStatus =
  | 'SCHEDULED'
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'ARRIVING'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  dashboardPath: string;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  defaultPaymentMethod?: PaymentMethod | null;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface FareBreakdown {
  baseFare: number;
  distanceCharge: number;
  timeCharge: number;
  platformFee: number;
  discountAmount: number;
  totalFare: number;
}

export interface FareEstimate {
  subType: VehicleSubType;
  category: VehicleCategory;
  displayName: string;
  description: string;
  capacity: number;
  imagePath: string;
  etaMinutes: number;
  breakdown: FareBreakdown;
}

export interface DriverSummary {
  id: number;
  fullName: string;
  phone: string;
  ratingAvg: number;
  vehicleModel: string | null;
  vehicleColor: string | null;
  registrationNumber: string | null;
}

export interface PaymentInfo {
  id: number;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  amount: number;
  currency: string;
  providerName: string;
  providerOrderId: string | null;
  providerPaymentId: string | null;
  simulationMode: boolean;
  paidAt: string | null;
}

export interface Booking {
  id: number;
  bookingCode: string;
  status: BookingStatus;
  vehicleCategory: VehicleCategory;
  vehicleSubType: VehicleSubType;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  distanceKm: number;
  durationMinutes: number;
  distanceEstimated: boolean;
  fareBreakdown: FareBreakdown;
  splitCount: number;
  splitFareAmount: number;
  ridePin: string | null;
  customerName: string;
  driver: DriverSummary | null;
  payment: PaymentInfo | null;
  preference: {
    quietRide: boolean;
    extraLuggage: boolean;
    acPreferred: boolean;
    accessibilityNeeded: boolean;
    pickupInstructions: string | null;
  } | null;
  rating: {
    id: number;
    score: number;
    feedback: string | null;
    createdAt: string;
  } | null;
  scheduledAt: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface LiveLocationUpdate {
  bookingId: number;
  driverId: number;
  latitude: number;
  longitude: number;
  heading: number | null;
  speedKmh: number | null;
  recordedAt: string;
  trackingActive: boolean;
}

export interface DriverDashboard {
  driverId: number;
  fullName: string;
  accountStatus: string;
  online: boolean;
  ratingAvg: number;
  completedRidesCount: number;
  totalEarnings: number;
  vehicleSummary: string | null;
  vehicleSubType: VehicleSubType | null;
  registrationNumber: string | null;
  incomingRequests: Booking[];
  assignedBookings: Booking[];
}

export interface AdminOverview {
  totalCustomers: number;
  totalDrivers: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  openSosEvents: number;
  openLostItems: number;
}

export interface FareRule {
  id: number;
  subType: VehicleSubType;
  baseFare: number;
  perKmRate: number;
  perMinuteRate: number;
  bookingFee: number;
  minimumFare: number;
  discountPercent: number;
}
