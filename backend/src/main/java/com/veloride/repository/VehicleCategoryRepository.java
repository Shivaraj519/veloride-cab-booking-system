package com.veloride.repository;

import com.veloride.domain.entity.VehicleCategoryEntity;
import com.veloride.domain.enums.VehicleSubType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface VehicleCategoryRepository extends JpaRepository<VehicleCategoryEntity, Long> {
    List<VehicleCategoryEntity> findByActiveTrueOrderByIdAsc();
    Optional<VehicleCategoryEntity> findByCode(VehicleSubType code);
}
