import {
  AdminOverview,
  AuthResponse,
  Booking,
  BookingStatus,
  DriverDashboard,
  FareEstimate,
  FareRule,
  LiveLocationUpdate,
  PaymentMethod,
  UserProfile,
  VehicleSubType,
} from '../types/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export function getStoredToken(): string | null {
  return sessionStorage.getItem('veloride_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  registerCustomer: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  }) =>
    request<AuthResponse>('/auth/register/customer', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  registerDriver: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    licenseNumber: string;
    vehicleSubType: VehicleSubType;
    registrationNumber: string;
    modelName: string;
    color: string;
    acAvailable: boolean;
  }) =>
    request<AuthResponse>('/auth/register/driver', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  registerAdmin: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    department?: string;
  }) =>
    request<AuthResponse>('/auth/register/admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request<UserProfile>('/auth/me'),
  updateMe: (payload: Partial<UserProfile>) =>
    request<UserProfile>('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Vehicles & Fares
  estimateFares: (distanceKm: number, durationMinutes: number) =>
    request<FareEstimate[]>(
      `/fares/estimate?distanceKm=${distanceKm}&durationMinutes=${durationMinutes}`
    ),
  recommendVehicle: (params: {
    passengers: number;
    extraLuggage: boolean;
    accessibilityNeeded: boolean;
    budgetTier: string;
  }) =>
    request<{ recommendedSubType: VehicleSubType }>(
      `/fares/recommend?passengers=${params.passengers}&extraLuggage=${params.extraLuggage}&accessibilityNeeded=${params.accessibilityNeeded}&budgetTier=${params.budgetTier}`
    ),

  // Customer Bookings
  createBooking: (payload: {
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
    paymentMethod: PaymentMethod;
    splitCount: number;
    scheduledAt?: string | null;
    quietRide: boolean;
    extraLuggage: boolean;
    acPreferred: boolean;
    accessibilityNeeded: boolean;
    pickupInstructions?: string;
  }) =>
    request<Booking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listBookings: () => request<Booking[]>('/bookings'),
  getBooking: (id: number) => request<Booking>(`/bookings/${id}`),
  cancelBooking: (id: number, reason?: string) =>
    request<Booking>(`/bookings/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  verifyPayment: (id: number, paymentId?: string) =>
    request(`/bookings/${id}/payment/verify`, {
      method: 'POST',
      body: JSON.stringify({ paymentId }),
    }),
  createTripShare: (id: number) =>
    request<{ shareToken: string; expiresAt: string }>(`/bookings/${id}/share`, {
      method: 'POST',
    }),
  rateTrip: (id: number, score: number, feedback: string) =>
    request(`/bookings/${id}/rating`, {
      method: 'POST',
      body: JSON.stringify({ score, feedback }),
    }),
  triggerSos: (id: number, latitude: number | null, longitude: number | null, notes: string) =>
    request(`/bookings/${id}/sos`, {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude, notes }),
    }),
  reportLostItem: (id: number, description: string, contactPhone?: string) =>
    request(`/bookings/${id}/lost-item`, {
      method: 'POST',
      body: JSON.stringify({ description, contactPhone }),
    }),
  getLatestDriverLocation: (id: number) =>
    request<LiveLocationUpdate | null>(`/bookings/${id}/driver-location`),

  // Public Trip Share
  getSharedTrip: (token: string) =>
    request<{
      bookingCode: string;
      status: BookingStatus;
      vehicleSubType: string;
      pickupAddress: string;
      destinationAddress: string;
      driverName: string | null;
      vehicleRegistration: string | null;
      driverLat: number | null;
      driverLng: number | null;
      lastLocationAt: string | null;
    }>(`/public/trip/${token}`),

  // Driver
  getDriverDashboard: () => request<DriverDashboard>('/driver/dashboard'),
  setDriverAvailability: (online: boolean) =>
    request<{ online: boolean }>('/driver/availability', {
      method: 'POST',
      body: JSON.stringify({ online }),
    }),
  acceptBooking: (id: number) =>
    request<Booking>(`/driver/bookings/${id}/accept`, { method: 'POST' }),
  updateDriverBookingStatus: (id: number, status: BookingStatus, ridePin?: string) =>
    request<Booking>(`/driver/bookings/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status, ridePin }),
    }),
  sendDriverLocation: (payload: {
    bookingId?: number | null;
    latitude: number;
    longitude: number;
    heading?: number | null;
    speedKmh?: number | null;
  }) =>
    request<LiveLocationUpdate>('/driver/location', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Notifications
  getNotifications: () =>
    request<Array<{ id: number; title: string; message: string; read: boolean; createdAt: string }>>(
      '/notifications'
    ),

  // Admin
  getAdminOverview: () => request<AdminOverview>('/admin/overview'),
  getAdminDrivers: () =>
    request<
      Array<{
        id: number;
        fullName: string;
        email: string;
        phone: string;
        licenseNumber: string;
        accountStatus: string;
        online: boolean;
        ratingAvg: number;
        completedRidesCount: number;
        vehicleSubType: string | null;
        registrationNumber: string | null;
      }>
    >('/admin/drivers'),
  updateAdminDriverStatus: (id: number, status: string) =>
    request<void>(`/admin/drivers/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getAdminCustomers: () =>
    request<
      Array<{ id: number; fullName: string; email: string; phone: string; active: boolean; createdAt: string }>
    >('/admin/customers'),
  getAdminBookings: () => request<Booking[]>('/admin/bookings'),
  getAdminFareRules: () => request<FareRule[]>('/admin/fare-rules'),
  updateAdminFareRule: (subType: VehicleSubType, rule: Omit<FareRule, 'id' | 'subType'>) =>
    request<FareRule>(`/admin/fare-rules/${subType}`, {
      method: 'PUT',
      body: JSON.stringify(rule),
    }),
  getAdminSos: () =>
    request<
      Array<{
        id: number;
        bookingCode: string;
        status: string;
        latitude: number | null;
        longitude: number | null;
        notes: string | null;
        createdAt: string;
      }>
    >('/admin/sos'),
  updateAdminSosStatus: (id: number, status: string) =>
    request<void>(`/admin/sos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getAdminLostItems: () =>
    request<
      Array<{
        id: number;
        bookingCode: string;
        itemDescription: string;
        contactPhone: string;
        status: string;
        resolutionNotes: string | null;
        createdAt: string;
      }>
    >('/admin/lost-items'),
  getAdminAuditLogs: () =>
    request<
      Array<{
        id: number;
        actorEmail: string;
        action: string;
        entityType: string;
        entityId: string;
        details: string;
        createdAt: string;
      }>
    >('/admin/audit-logs'),
};
