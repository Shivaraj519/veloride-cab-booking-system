package com.veloride.repository;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.enums.BookingStatus;
import com.veloride.domain.enums.VehicleSubType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingCode(String bookingCode);
    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Booking> findByDriverIdOrderByCreatedAtDesc(Long driverId);
    List<Booking> findByStatusAndVehicleSubTypeOrderByCreatedAtAsc(BookingStatus status, VehicleSubType subType);
    long countByStatus(BookingStatus status);
    long countByStatusIn(Collection<BookingStatus> statuses);
    List<Booking> findAllByOrderByCreatedAtDesc();
}
