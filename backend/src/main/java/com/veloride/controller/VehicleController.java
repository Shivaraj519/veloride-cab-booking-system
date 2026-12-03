package com.veloride.controller;

import com.veloride.domain.entity.VehicleCategoryEntity;
import com.veloride.domain.enums.VehicleSubType;
import com.veloride.repository.VehicleCategoryRepository;
import com.veloride.service.BookingService;
import com.veloride.service.RideRecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class VehicleController {

    private final VehicleCategoryRepository categoryRepository;
    private final BookingService bookingService;
    private final RideRecommendationService recommendationService;

    public VehicleController(VehicleCategoryRepository categoryRepository,
                             BookingService bookingService,
                             RideRecommendationService recommendationService) {
        this.categoryRepository = categoryRepository;
        this.bookingService = bookingService;
        this.recommendationService = recommendationService;
    }

    @GetMapping("/vehicles/categories")
    public ResponseEntity<List<VehicleCategoryEntity>> getCategories() {
        return ResponseEntity.ok(categoryRepository.findByActiveTrueOrderByIdAsc());
    }

    @GetMapping("/fares/estimate")
    public ResponseEntity<List<BookingService.FareEstimateDto>> estimateFares(
            @RequestParam BigDecimal distanceKm,
            @RequestParam int durationMinutes) {
        return ResponseEntity.ok(bookingService.estimateAllFares(distanceKm, durationMinutes));
    }

    @GetMapping("/fares/recommend")
    public ResponseEntity<Map<String, String>> recommend(
            @RequestParam(defaultValue = "1") int passengers,
            @RequestParam(defaultValue = "false") boolean extraLuggage,
            @RequestParam(defaultValue = "false") boolean accessibilityNeeded,
            @RequestParam(defaultValue = "STANDARD") String budgetTier) {
        VehicleSubType recommended = recommendationService.recommend(passengers, extraLuggage, accessibilityNeeded, budgetTier);
        return ResponseEntity.ok(Map.of("recommendedSubType", recommended.name()));
    }
}
