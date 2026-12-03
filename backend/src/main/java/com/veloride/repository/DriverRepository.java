package com.veloride.repository;

import com.veloride.domain.entity.Driver;
import com.veloride.domain.enums.DriverAccountStatus;
import com.veloride.domain.enums.VehicleSubType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByEmail(String email);
    boolean existsByLicenseNumber(String licenseNumber);

    @Query("SELECT d FROM Driver d JOIN FETCH d.vehicle v WHERE d.online = true AND d.active = true " +
           "AND d.accountStatus = :status AND d.currentWorkload = 0 AND v.active = true AND v.subType = :subType")
    List<Driver> findAvailableDriversForSubType(@Param("status") DriverAccountStatus status,
                                                @Param("subType") VehicleSubType subType);
}
