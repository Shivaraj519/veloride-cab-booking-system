package com.veloride.service;

import com.veloride.domain.entity.*;
import com.veloride.domain.enums.*;
import com.veloride.domain.exception.ResourceNotFoundException;
import com.veloride.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class AdminService {

    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final FareRuleRepository fareRuleRepository;
    private final EmergencyEventRepository emergencyEventRepository;
    private final LostItemReportRepository lostItemRepository;
    private final AuditLogRepository auditLogRepository;
    private final BookingService bookingService;
    private final AuditService auditService;

    public AdminService(CustomerRepository customerRepository,
                        DriverRepository driverRepository,
                        VehicleRepository vehicleRepository,
                        BookingRepository bookingRepository,
                        PaymentRepository paymentRepository,
                        FareRuleRepository fareRuleRepository,
                        EmergencyEventRepository emergencyEventRepository,
                        LostItemReportRepository lostItemRepository,
                        AuditLogRepository auditLogRepository,
                        BookingService bookingService,
                        AuditService auditService) {
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.fareRuleRepository = fareRuleRepository;
        this.emergencyEventRepository = emergencyEventRepository;
        this.lostItemRepository = lostItemRepository;
        this.auditLogRepository = auditLogRepository;
        this.bookingService = bookingService;
        this.auditService = auditService;
    }

    public AdminOverviewDto getOverview() {
        long totalCustomers = customerRepository.count();
        long totalDrivers = driverRepository.count();
        long activeBookings = bookingRepository.countByStatusIn(List.of(
                BookingStatus.REQUESTED, BookingStatus.ACCEPTED, BookingStatus.ARRIVING,
                BookingStatus.ARRIVED, BookingStatus.IN_PROGRESS));
        long completedBookings = bookingRepository.countByStatus(BookingStatus.COMPLETED);
        long cancelledBookings = bookingRepository.countByStatus(BookingStatus.CANCELLED);

        BigDecimal totalRevenue = paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentStatus() == PaymentStatus.COMPLETED)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long openSos = emergencyEventRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(e -> e.getStatus() != SosStatus.RESOLVED).count();
        long openLostItems = lostItemRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(l -> l.getStatus() != LostItemStatus.CLOSED).count();

        return new AdminOverviewDto(totalCustomers, totalDrivers, activeBookings,
                completedBookings, cancelledBookings, totalRevenue, openSos, openLostItems);
    }

    public List<AdminDriverDto> listDrivers() {
        return driverRepository.findAll().stream()
                .map(d -> new AdminDriverDto(d.getId(), d.getFullName(), d.getEmail(), d.getPhone(),
                        d.getLicenseNumber(), d.getAccountStatus().name(), d.isOnline(),
                        d.getRatingAvg(), d.getCompletedRidesCount(),
                        d.getVehicle() != null ? d.getVehicle().getSubType().name() : null,
                        d.getVehicle() != null ? d.getVehicle().getRegistrationNumber() : null))
                .toList();
    }

    @Transactional
    public void updateDriverStatus(Long driverId, DriverAccountStatus status) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found."));
        driver.setAccountStatus(status);
        if (status == DriverAccountStatus.SUSPENDED) {
            driver.setOnline(false);
        }
        driverRepository.save(driver);
        auditService.record(null, "ADMIN_DRIVER_STATUS", "Driver", String.valueOf(driverId), status.name());
    }

    public List<AdminCustomerDto> listCustomers() {
        return customerRepository.findAll().stream()
                .map(c -> new AdminCustomerDto(c.getId(), c.getFullName(), c.getEmail(), c.getPhone(), c.isActive(), c.getCreatedAt()))
                .toList();
    }

    public List<BookingService.BookingDto> listAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(b -> bookingService.toBookingDto(b, false))
                .toList();
    }

    public List<FareRule> listFareRules() {
        return fareRuleRepository.findAll();
    }

    @Transactional
    public FareRule updateFareRule(VehicleSubType subType, UpdateFareRuleRequest req) {
        FareRule rule = fareRuleRepository.findBySubType(subType)
                .orElseThrow(() -> new ResourceNotFoundException("Fare rule not found for " + subType));
        rule.setBaseFare(req.baseFare());
        rule.setPerKmRate(req.perKmRate());
        rule.setPerMinuteRate(req.perMinuteRate());
        rule.setBookingFee(req.bookingFee());
        rule.setMinimumFare(req.minimumFare());
        rule.setDiscountPercent(req.discountPercent() != null ? req.discountPercent() : BigDecimal.ZERO);
        FareRule saved = fareRuleRepository.save(rule);
        auditService.record(null, "ADMIN_FARE_RULE_UPDATED", "FareRule", subType.name(), "Base=" + req.baseFare());
        return saved;
    }

    public List<BookingService.EmergencyEventDto> listSosEvents() {
        return emergencyEventRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(e -> new BookingService.EmergencyEventDto(e.getId(), e.getBooking().getBookingCode(),
                        e.getStatus().name(), e.getLatitude(), e.getLongitude(), e.getNotes(), e.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void resolveSosEvent(Long eventId, SosStatus status) {
        EmergencyEvent event = emergencyEventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("SOS event not found."));
        event.setStatus(status);
        if (status == SosStatus.RESOLVED) {
            event.setResolvedAt(Instant.now());
        }
        emergencyEventRepository.save(event);
    }

    public List<BookingService.LostItemDto> listLostItems() {
        return lostItemRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(r -> new BookingService.LostItemDto(r.getId(), r.getBooking().getBookingCode(),
                        r.getItemDescription(), r.getContactPhone(), r.getStatus().name(),
                        r.getResolutionNotes(), r.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void updateLostItem(Long reportId, LostItemStatus status, String notes) {
        LostItemReport report = lostItemRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item report not found."));
        report.setStatus(status);
        report.setResolutionNotes(notes);
        lostItemRepository.save(report);
    }

    public List<AuditLog> listAuditLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }

    public record AdminOverviewDto(long totalCustomers, long totalDrivers, long activeBookings,
                                   long completedBookings, long cancelledBookings, BigDecimal totalRevenue,
                                   long openSosEvents, long openLostItems) {}

    public record AdminDriverDto(Long id, String fullName, String email, String phone, String licenseNumber,
                                 String accountStatus, boolean online, BigDecimal ratingAvg,
                                 int completedRidesCount, String vehicleSubType, String registrationNumber) {}

    public record AdminCustomerDto(Long id, String fullName, String email, String phone, boolean active, Instant createdAt) {}

    public record UpdateFareRuleRequest(BigDecimal baseFare, BigDecimal perKmRate, BigDecimal perMinuteRate,
                                        BigDecimal bookingFee, BigDecimal minimumFare, BigDecimal discountPercent) {}
}
