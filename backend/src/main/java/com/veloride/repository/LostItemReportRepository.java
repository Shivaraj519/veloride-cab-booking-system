package com.veloride.repository;

import com.veloride.domain.entity.LostItemReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LostItemReportRepository extends JpaRepository<LostItemReport, Long> {
    List<LostItemReport> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<LostItemReport> findAllByOrderByCreatedAtDesc();
}
