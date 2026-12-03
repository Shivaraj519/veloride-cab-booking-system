package com.veloride.service;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.entity.Driver;
import com.veloride.domain.entity.Payment;
import com.veloride.domain.enums.BookingStatus;
import com.veloride.domain.enums.DriverAccountStatus;
import com.veloride.domain.enums.PaymentMethod;
import com.veloride.domain.enums.PaymentStatus;
import com.veloride.domain.exception.ResourceNotFoundException;
import com.veloride.domain.exception.UnauthorizedActionException;
import com.veloride.repository.BookingRepository;
import com.veloride.repository.DriverRepository;
import com.veloride.repository.PaymentRepository;
import com.veloride.service.location.LocationTrackingService;
import com.veloride.service.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BookingService bookingService;
    private final LocationTrackingService locationTrackingService;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public DriverService(DriverRepository driverRepository,
                         BookingRepository bookingRepository,
                         PaymentRepository paymentRepository,
                         BookingService bookingService,
                         LocationTrackingService locationTrackingService,
                         NotificationService notificationService,
                         AuditService auditService) {
        this.driverRepository = driverRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.bookingService = bookingService;
        this.locationTrackingService = locationTrackingService;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    public DriverDashboardDto getDashboard(String email) {
        Driver driver = getDriver(email);
        List<Booking> myBookings = bookingRepository.findByDriverIdOrderByCreatedAtDesc(driver.getId());
        List<BookingService.BookingDto> assigned = myBookings.stream()
                .map(b -> bookingService.toBookingDto(b, false))
                .toList();

        List<BookingService.BookingDto> incoming = driver.isOnline() && driver.getVehicle() != null
                ? bookingRepository.findByStatusAndVehicleSubTypeOrderByCreatedAtAsc(
                        BookingStatus.REQUESTED, driver.getVehicle().getSubType())
                .stream().map(b -> bookingService.toBookingDto(b, false)).toList()
                : List.of();

        BigDecimal totalEarnings = myBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.COMPLETED)
                .map(Booking::getTotalFare)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DriverDashboardDto(
                driver.getId(),
                driver.getFullName(),
                driver.getAccountStatus().name(),
                driver.isOnline(),
                driver.getRatingAvg(),
                driver.getCompletedRidesCount(),
                totalEarnings,
                driver.getVehicle() != null ? driver.getVehicle().getVehicleSummary() : null,
                driver.getVehicle() != null ? driver.getVehicle().getSubType().name() : null,
                driver.getVehicle() != null ? driver.getVehicle().getRegistrationNumber() : null,
                incoming,
                assigned
        );
    }

    @Transactional
    public boolean setOnlineStatus(String email, boolean online) {
        Driver driver = getDriver(email);
        if (driver.getAccountStatus() != DriverAccountStatus.APPROVED) {
            throw new UnauthorizedActionException("Driver account is not approved to go online.");
        }
        driver.setOnline(online);
        driverRepository.save(driver);
        return driver.isOnline();
    }

    @Transactional
    public BookingService.BookingDto acceptBooking(String email, Long bookingId) {
        Driver driver = getDriver(email);
        if (!driver.isOnline() || driver.getAccountStatus() != DriverAccountStatus.APPROVED) {
            throw new UnauthorizedActionException("Driver must be online and approved to accept bookings.");
        }
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (driver.getVehicle() == null || booking.getVehicleSubType() != driver.getVehicle().getSubType()) {
            throw new UnauthorizedActionException("Vehicle type does not match this booking.");
        }
        booking.assignDriver(driver, driver.getVehicle());
        driver.incrementWorkload();
        Booking saved = bookingRepository.save(booking);
        notificationService.notify(booking.getCustomer(), "Driver Accepted",
                driver.getFullName() + " accepted your ride " + booking.getBookingCode());
        bookingService.broadcastBookingUpdate(saved);
        return bookingService.toBookingDto(saved, false);
    }

    @Transactional
    public BookingService.BookingDto updateBookingStatus(String email, Long bookingId, BookingStatus targetStatus, String pin) {
        Driver driver = getDriver(email);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (booking.getDriver() == null || !booking.getDriver().getId().equals(driver.getId())) {
            throw new UnauthorizedActionException("You are not assigned to this booking.");
        }

        booking.transitionTo(targetStatus, pin);
        if (targetStatus == BookingStatus.COMPLETED || targetStatus == BookingStatus.CANCELLED) {
            driver.decrementWorkload();
            if (targetStatus == BookingStatus.COMPLETED) {
                Payment payment = booking.getPayment();
                if (payment != null && payment.getPaymentMethod() == PaymentMethod.CASH) {
                    payment.setPaymentStatus(PaymentStatus.COMPLETED);
                    payment.setPaidAt(Instant.now());
                    paymentRepository.save(payment);
                }
            }
        }

        Booking saved = bookingRepository.save(booking);
        notificationService.notify(booking.getCustomer(), "Ride Status Updated",
                "Booking " + booking.getBookingCode() + " is now " + targetStatus.name());
        bookingService.broadcastBookingUpdate(saved);
        auditService.record(driver, "DRIVER_STATUS_UPDATE", "Booking", String.valueOf(saved.getId()), targetStatus.name());
        return bookingService.toBookingDto(saved, false);
    }

    public LocationTrackingService.LocationBroadcastDto updateLocation(String email, Long bookingId,
                                                                       double lat, double lng,
                                                                       Double heading, Double speedKmh) {
        Driver driver = getDriver(email);
        return locationTrackingService.recordAndBroadcast(driver.getId(), bookingId, lat, lng, heading, speedKmh);
    }

    private Driver getDriver(String email) {
        return driverRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found."));
    }

    public record DriverDashboardDto(Long driverId, String fullName, String accountStatus, boolean online,
                                     BigDecimal ratingAvg, int completedRidesCount, BigDecimal totalEarnings,
                                     String vehicleSummary, String vehicleSubType, String registrationNumber,
                                     List<BookingService.BookingDto> incomingRequests,
                                     List<BookingService.BookingDto> assignedBookings) {}
}
