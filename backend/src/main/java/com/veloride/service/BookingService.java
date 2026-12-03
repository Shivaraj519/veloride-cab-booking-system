package com.veloride.service;

import com.veloride.domain.entity.*;
import com.veloride.domain.enums.*;
import com.veloride.domain.exception.FareValidationException;
import com.veloride.domain.exception.ResourceNotFoundException;
import com.veloride.domain.exception.UnauthorizedActionException;
import com.veloride.repository.*;
import com.veloride.service.assignment.DriverAssignmentStrategy;
import com.veloride.service.fare.FareBreakdown;
import com.veloride.service.fare.FareStrategyFactory;
import com.veloride.service.notification.NotificationService;
import com.veloride.service.payment.PaymentGateway;
import com.veloride.service.payment.PaymentInitiationResult;
import com.veloride.service.payment.PaymentVerificationResult;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final FareRuleRepository fareRuleRepository;
    private final VehicleCategoryRepository categoryRepository;
    private final PaymentRepository paymentRepository;
    private final ScheduledRideRepository scheduledRideRepository;
    private final TripSharingSessionRepository tripSharingRepository;
    private final RatingRepository ratingRepository;
    private final EmergencyEventRepository emergencyEventRepository;
    private final LostItemReportRepository lostItemRepository;
    private final DriverLocationRepository driverLocationRepository;
    private final FareStrategyFactory fareStrategyFactory;
    private final DriverAssignmentStrategy driverAssignmentStrategy;
    private final PaymentGateway paymentGateway;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final SimpMessagingTemplate messagingTemplate;

    public BookingService(BookingRepository bookingRepository,
                          CustomerRepository customerRepository,
                          FareRuleRepository fareRuleRepository,
                          VehicleCategoryRepository categoryRepository,
                          PaymentRepository paymentRepository,
                          ScheduledRideRepository scheduledRideRepository,
                          TripSharingSessionRepository tripSharingRepository,
                          RatingRepository ratingRepository,
                          EmergencyEventRepository emergencyEventRepository,
                          LostItemReportRepository lostItemRepository,
                          DriverLocationRepository driverLocationRepository,
                          FareStrategyFactory fareStrategyFactory,
                          DriverAssignmentStrategy driverAssignmentStrategy,
                          PaymentGateway paymentGateway,
                          NotificationService notificationService,
                          AuditService auditService,
                          SimpMessagingTemplate messagingTemplate) {
        this.bookingRepository = bookingRepository;
        this.customerRepository = customerRepository;
        this.fareRuleRepository = fareRuleRepository;
        this.categoryRepository = categoryRepository;
        this.paymentRepository = paymentRepository;
        this.scheduledRideRepository = scheduledRideRepository;
        this.tripSharingRepository = tripSharingRepository;
        this.ratingRepository = ratingRepository;
        this.emergencyEventRepository = emergencyEventRepository;
        this.lostItemRepository = lostItemRepository;
        this.driverLocationRepository = driverLocationRepository;
        this.fareStrategyFactory = fareStrategyFactory;
        this.driverAssignmentStrategy = driverAssignmentStrategy;
        this.paymentGateway = paymentGateway;
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.messagingTemplate = messagingTemplate;
    }

    public List<FareEstimateDto> estimateAllFares(BigDecimal distanceKm, int durationMinutes) {
        return categoryRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(cat -> {
                    FareRule rule = fareRuleRepository.findBySubType(cat.getCode())
                            .orElseThrow(() -> new ResourceNotFoundException("Fare rule missing for " + cat.getCode()));
                    FareBreakdown breakdown = fareStrategyFactory.getStrategy(cat.getCode())
                            .calculate(rule, distanceKm, durationMinutes);
                    int etaMinutes = switch (cat.getCode()) {
                        case BIKE -> 3;
                        case AUTO -> 4;
                        case MINI, SEDAN -> 6;
                        case SUV -> 8;
                    };
                    return new FareEstimateDto(
                            cat.getCode(),
                            cat.getCategory(),
                            cat.getDisplayName(),
                            cat.getDescription(),
                            cat.getCapacity(),
                            cat.getImagePath(),
                            etaMinutes,
                            breakdown
                    );
                }).toList();
    }

    @Transactional
    public BookingDto createBooking(String customerEmail, CreateBookingRequest req) {
        Customer customer = customerRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));

        FareRule rule = fareRuleRepository.findBySubType(req.vehicleSubType())
                .orElseThrow(() -> new ResourceNotFoundException("Fare rule not configured for " + req.vehicleSubType()));

        FareBreakdown breakdown = fareStrategyFactory.getStrategy(req.vehicleSubType())
                .calculate(rule, req.distanceKm(), req.durationMinutes());

        boolean isScheduled = req.scheduledAt() != null && req.scheduledAt().isAfter(Instant.now().plus(2, ChronoUnit.MINUTES));

        Booking booking = new Booking();
        booking.setBookingCode("VR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setCustomer(customer);
        booking.setVehicleCategory(req.vehicleSubType().getCategory());
        booking.setVehicleSubType(req.vehicleSubType());
        booking.setPickupAddress(req.pickupAddress());
        booking.setPickupLat(req.pickupLat());
        booking.setPickupLng(req.pickupLng());
        booking.setDestinationAddress(req.destinationAddress());
        booking.setDestinationLat(req.destinationLat());
        booking.setDestinationLng(req.destinationLng());
        booking.setDistanceKm(req.distanceKm());
        booking.setDurationMinutes(req.durationMinutes());
        booking.setDistanceEstimated(req.distanceEstimated());
        booking.setBaseFare(breakdown.baseFare());
        booking.setDistanceCharge(breakdown.distanceCharge());
        booking.setTimeCharge(breakdown.timeCharge());
        booking.setPlatformFee(breakdown.platformFee());
        booking.setDiscountAmount(breakdown.discountAmount());
        booking.setTotalFare(breakdown.totalFare());
        booking.setSplitCount(req.splitCount() > 0 ? req.splitCount() : 1);
        booking.setRidePin(String.format("%04d", RANDOM.nextInt(10000)));
        booking.setScheduledAt(req.scheduledAt());
        booking.setStatus(isScheduled ? BookingStatus.SCHEDULED : BookingStatus.REQUESTED);

        RidePreference pref = new RidePreference();
        pref.setBooking(booking);
        pref.setQuietRide(req.quietRide());
        pref.setExtraLuggage(req.extraLuggage());
        pref.setAcPreferred(req.acPreferred());
        pref.setAccessibilityNeeded(req.accessibilityNeeded());
        pref.setPickupInstructions(req.pickupInstructions());
        booking.setPreference(pref);

        PaymentMethod method = req.paymentMethod() != null ? req.paymentMethod() : customer.getDefaultPaymentMethod();
        PaymentInitiationResult init = paymentGateway.initiatePayment(booking, method);
        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setPaymentMethod(method);
        payment.setPaymentStatus(PaymentStatus.PENDING);
        payment.setAmount(breakdown.totalFare());
        payment.setProviderName(init.providerName());
        payment.setProviderOrderId(init.orderId());
        payment.setSimulationMode(init.simulationMode());
        booking.setPayment(payment);

        Booking saved = bookingRepository.save(booking);

        if (isScheduled) {
            ScheduledRide sr = new ScheduledRide();
            sr.setBooking(saved);
            sr.setScheduledFor(req.scheduledAt());
            scheduledRideRepository.save(sr);
            notificationService.notify(customer, "Ride Scheduled",
                    "Booking " + saved.getBookingCode() + " is scheduled for " + req.scheduledAt());
        } else {
            attemptSmartAssignment(saved);
            if (saved.getStatus() == BookingStatus.REQUESTED) {
                messagingTemplate.convertAndSend(
                        "/topic/drivers/requests/" + saved.getVehicleSubType().name(),
                        toBookingDto(saved, false));
            }
        }

        auditService.record(customer, "BOOKING_CREATED", "Booking", String.valueOf(saved.getId()), saved.getBookingCode());
        return toBookingDto(saved, true);
    }

    @Transactional
    public void attemptSmartAssignment(Booking booking) {
        driverAssignmentStrategy.findBestDriver(booking).ifPresent(driver -> {
            driver.incrementWorkload();
            booking.assignDriver(driver, driver.getVehicle());
            bookingRepository.save(booking);
            notificationService.notify(booking.getCustomer(), "Driver Assigned",
                    driver.getFullName() + " (" + driver.getVehicle().getRegistrationNumber() + ") is assigned to " + booking.getBookingCode());
            notificationService.notify(driver, "New Ride Assigned",
                    "Pickup at " + booking.getPickupAddress() + " for " + booking.getBookingCode());
            broadcastBookingUpdate(booking);
        });
    }

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void dispatchDueScheduledRides() {
        List<ScheduledRide> due = scheduledRideRepository
                .findByDispatchedFalseAndScheduledForBefore(Instant.now().plus(5, ChronoUnit.MINUTES));
        for (ScheduledRide sr : due) {
            Booking b = sr.getBooking();
            if (b.getStatus() == BookingStatus.SCHEDULED) {
                b.setStatus(BookingStatus.REQUESTED);
                attemptSmartAssignment(b);
            }
            sr.setDispatched(true);
            scheduledRideRepository.save(sr);
        }
    }

    public List<BookingDto> getCustomerBookings(String email) {
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream().map(b -> toBookingDto(b, true)).toList();
    }

    public BookingDto getBookingForCustomer(String email, Long bookingId) {
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        return toBookingDto(booking, true);
    }

    @Transactional
    public BookingDto cancelBooking(String email, Long bookingId, String reason) {
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        booking.cancel(reason != null && !reason.isBlank() ? reason : "Cancelled by customer");
        if (booking.getDriver() != null) {
            booking.getDriver().decrementWorkload();
            notificationService.notify(booking.getDriver(), "Booking Cancelled",
                    "Booking " + booking.getBookingCode() + " was cancelled by the customer.");
        }
        Booking saved = bookingRepository.save(booking);
        broadcastBookingUpdate(saved);
        auditService.record(booking.getCustomer(), "BOOKING_CANCELLED", "Booking", String.valueOf(saved.getId()), saved.getCancellationReason());
        return toBookingDto(saved, true);
    }

    @Transactional
    public PaymentDto verifyPayment(String email, Long bookingId, String paymentId, String signature) {
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        Payment payment = booking.getPayment();
        if (payment == null) {
            throw new ResourceNotFoundException("Payment record not found.");
        }
        PaymentVerificationResult result = paymentGateway.verifyPayment(payment.getProviderOrderId(), paymentId, signature);
        if (!result.verified()) {
            payment.setPaymentStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new FareValidationException("Payment verification failed: " + result.message());
        }
        payment.setPaymentStatus(PaymentStatus.COMPLETED);
        payment.setProviderPaymentId(result.providerPaymentId());
        payment.setPaidAt(Instant.now());
        Payment saved = paymentRepository.save(payment);
        notificationService.notify(booking.getCustomer(), "Payment Confirmed",
                "Payment of INR " + saved.getAmount() + " completed for " + booking.getBookingCode());
        return toPaymentDto(saved);
    }

    @Transactional
    public TripShareDto createTripShare(String email, Long bookingId) {
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        TripSharingSession session = new TripSharingSession();
        session.setBooking(booking);
        session.setShareToken(UUID.randomUUID().toString().replace("-", ""));
        session.setExpiresAt(Instant.now().plus(12, ChronoUnit.HOURS));
        TripSharingSession saved = tripSharingRepository.save(session);
        return new TripShareDto(saved.getShareToken(), saved.getExpiresAt());
    }

    public PublicTripViewDto getPublicSharedTrip(String token) {
        TripSharingSession session = tripSharingRepository.findByShareToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Trip share link not found."));
        if (!session.isValidNow()) {
            throw new UnauthorizedActionException("This trip sharing link has expired or been revoked.");
        }
        Booking b = session.getBooking();
        DriverLocation latest = b.getDriver() != null
                ? driverLocationRepository.findTopByBookingIdOrderByRecordedAtDesc(b.getId()).orElse(null)
                : null;
        return new PublicTripViewDto(
                b.getBookingCode(),
                b.getStatus().name(),
                b.getVehicleSubType().name(),
                b.getPickupAddress(),
                b.getDestinationAddress(),
                b.getDriver() != null ? b.getDriver().getFullName() : null,
                b.getVehicle() != null ? b.getVehicle().getRegistrationNumber() : null,
                latest != null ? latest.getLatitude() : null,
                latest != null ? latest.getLongitude() : null,
                latest != null ? latest.getRecordedAt() : null
        );
    }

    @Transactional
    public RatingDto submitRating(String email, Long bookingId, int score, String feedback) {
        if (score < 1 || score > 5) {
            throw new FareValidationException("Rating score must be between 1 and 5.");
        }
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        if (booking.getStatus() != BookingStatus.COMPLETED || booking.getDriver() == null) {
            throw new FareValidationException("Ratings can only be submitted after trip completion.");
        }
        if (ratingRepository.findByBookingId(bookingId).isPresent()) {
            throw new FareValidationException("Rating already submitted for this booking.");
        }
        Rating rating = new Rating();
        rating.setBooking(booking);
        rating.setCustomer(booking.getCustomer());
        rating.setDriver(booking.getDriver());
        rating.setScore(score);
        rating.setFeedback(feedback);
        Rating saved = ratingRepository.save(rating);
        booking.getDriver().recordCompletedRide(score);
        return new RatingDto(saved.getId(), saved.getScore(), saved.getFeedback(), saved.getCreatedAt());
    }

    @Transactional
    public EmergencyEventDto triggerSos(String email, Long bookingId, Double lat, Double lng, String notes) {
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        EmergencyEvent event = new EmergencyEvent();
        event.setBooking(booking);
        event.setReportedBy(booking.getCustomer());
        event.setLatitude(lat);
        event.setLongitude(lng);
        event.setNotes(notes);
        EmergencyEvent saved = emergencyEventRepository.save(event);
        auditService.record(booking.getCustomer(), "SOS_TRIGGERED", "EmergencyEvent", String.valueOf(saved.getId()),
                "Booking " + booking.getBookingCode());
        return new EmergencyEventDto(saved.getId(), booking.getBookingCode(), saved.getStatus().name(),
                saved.getLatitude(), saved.getLongitude(), saved.getNotes(), saved.getCreatedAt());
    }

    @Transactional
    public LostItemDto reportLostItem(String email, Long bookingId, String description, String contactPhone) {
        Booking booking = getOwnedCustomerBooking(email, bookingId);
        LostItemReport report = new LostItemReport();
        report.setBooking(booking);
        report.setCustomer(booking.getCustomer());
        report.setItemDescription(description);
        report.setContactPhone(contactPhone != null && !contactPhone.isBlank() ? contactPhone : booking.getCustomer().getPhone());
        LostItemReport saved = lostItemRepository.save(report);
        return new LostItemDto(saved.getId(), booking.getBookingCode(), saved.getItemDescription(),
                saved.getContactPhone(), saved.getStatus().name(), saved.getResolutionNotes(), saved.getCreatedAt());
    }

    public List<LostItemDto> getCustomerLostItems(String email) {
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
        return lostItemRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(r -> new LostItemDto(r.getId(), r.getBooking().getBookingCode(), r.getItemDescription(),
                        r.getContactPhone(), r.getStatus().name(), r.getResolutionNotes(), r.getCreatedAt()))
                .toList();
    }

    private Booking getOwnedCustomerBooking(String email, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (!booking.getCustomer().getEmail().equalsIgnoreCase(email)) {
            throw new UnauthorizedActionException("You do not have access to this booking.");
        }
        return booking;
    }

    public void broadcastBookingUpdate(Booking booking) {
        messagingTemplate.convertAndSend("/topic/bookings/" + booking.getId() + "/status", toBookingDto(booking, false));
    }

    public BookingDto toBookingDto(Booking b, boolean includePin) {
        Driver d = b.getDriver();
        Vehicle v = b.getVehicle();
        Payment p = b.getPayment();
        RidePreference pref = b.getPreference();
        Rating r = b.getRating();

        return new BookingDto(
                b.getId(),
                b.getBookingCode(),
                b.getStatus().name(),
                b.getVehicleCategory().name(),
                b.getVehicleSubType().name(),
                b.getPickupAddress(),
                b.getPickupLat(),
                b.getPickupLng(),
                b.getDestinationAddress(),
                b.getDestinationLat(),
                b.getDestinationLng(),
                b.getDistanceKm(),
                b.getDurationMinutes(),
                b.isDistanceEstimated(),
                new FareBreakdown(b.getBaseFare(), b.getDistanceCharge(), b.getTimeCharge(),
                        b.getPlatformFee(), b.getDiscountAmount(), b.getTotalFare()),
                b.getSplitCount(),
                b.getSplitFareAmount(),
                includePin ? b.getRidePin() : null,
                b.getCustomer().getFullName(),
                d != null ? new DriverSummaryDto(d.getId(), d.getFullName(), d.getPhone(), d.getRatingAvg(),
                        v != null ? v.getModelName() : null,
                        v != null ? v.getColor() : null,
                        v != null ? v.getRegistrationNumber() : null) : null,
                p != null ? toPaymentDto(p) : null,
                pref != null ? new PreferenceDto(pref.isQuietRide(), pref.isExtraLuggage(), pref.isAcPreferred(),
                        pref.isAccessibilityNeeded(), pref.getPickupInstructions()) : null,
                r != null ? new RatingDto(r.getId(), r.getScore(), r.getFeedback(), r.getCreatedAt()) : null,
                b.getScheduledAt(),
                b.getCreatedAt(),
                b.getCompletedAt()
        );
    }

    private PaymentDto toPaymentDto(Payment p) {
        return new PaymentDto(p.getId(), p.getPaymentMethod().name(), p.getPaymentStatus().name(),
                p.getAmount(), p.getCurrency(), p.getProviderName(), p.getProviderOrderId(),
                p.getProviderPaymentId(), p.isSimulationMode(), p.getPaidAt());
    }

    public record FareEstimateDto(VehicleSubType subType, VehicleCategory category, String displayName,
                                  String description, int capacity, String imagePath, int etaMinutes,
                                  FareBreakdown breakdown) {}

    public record CreateBookingRequest(VehicleSubType vehicleSubType, String pickupAddress, double pickupLat, double pickupLng,
                                       String destinationAddress, double destinationLat, double destinationLng,
                                       BigDecimal distanceKm, int durationMinutes, boolean distanceEstimated,
                                       PaymentMethod paymentMethod, int splitCount, Instant scheduledAt,
                                       boolean quietRide, boolean extraLuggage, boolean acPreferred,
                                       boolean accessibilityNeeded, String pickupInstructions) {}

    public record DriverSummaryDto(Long id, String fullName, String phone, BigDecimal ratingAvg,
                                   String vehicleModel, String vehicleColor, String registrationNumber) {}

    public record PaymentDto(Long id, String paymentMethod, String paymentStatus, BigDecimal amount,
                             String currency, String providerName, String providerOrderId,
                             String providerPaymentId, boolean simulationMode, Instant paidAt) {}

    public record PreferenceDto(boolean quietRide, boolean extraLuggage, boolean acPreferred,
                                boolean accessibilityNeeded, String pickupInstructions) {}

    public record RatingDto(Long id, int score, String feedback, Instant createdAt) {}

    public record BookingDto(Long id, String bookingCode, String status, String vehicleCategory, String vehicleSubType,
                             String pickupAddress, double pickupLat, double pickupLng,
                             String destinationAddress, double destinationLat, double destinationLng,
                             BigDecimal distanceKm, int durationMinutes, boolean distanceEstimated,
                             FareBreakdown fareBreakdown, int splitCount, BigDecimal splitFareAmount, String ridePin,
                             String customerName, DriverSummaryDto driver, PaymentDto payment,
                             PreferenceDto preference, RatingDto rating,
                             Instant scheduledAt, Instant createdAt, Instant completedAt) {}

    public record TripShareDto(String shareToken, Instant expiresAt) {}

    public record PublicTripViewDto(String bookingCode, String status, String vehicleSubType,
                                    String pickupAddress, String destinationAddress,
                                    String driverName, String vehicleRegistration,
                                    Double driverLat, Double driverLng, Instant lastLocationAt) {}

    public record EmergencyEventDto(Long id, String bookingCode, String status, Double latitude, Double longitude,
                                    String notes, Instant createdAt) {}

    public record LostItemDto(Long id, String bookingCode, String itemDescription, String contactPhone,
                              String status, String resolutionNotes, Instant createdAt) {}
}
