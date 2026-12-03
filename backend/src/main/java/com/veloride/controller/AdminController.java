package com.veloride.controller;

import com.veloride.domain.entity.AuditLog;
import com.veloride.domain.entity.FareRule;
import com.veloride.domain.enums.DriverAccountStatus;
import com.veloride.domain.enums.LostItemStatus;
import com.veloride.domain.enums.SosStatus;
import com.veloride.domain.enums.VehicleSubType;
import com.veloride.service.AdminService;
import com.veloride.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AdminService.AdminOverviewDto> overview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/drivers")
    public ResponseEntity<List<AdminService.AdminDriverDto>> listDrivers() {
        return ResponseEntity.ok(adminService.listDrivers());
    }

    @PatchMapping("/drivers/{id}/status")
    public ResponseEntity<Void> updateDriverStatus(@PathVariable Long id,
                                                   @RequestBody DriverStatusRequest req) {
        adminService.updateDriverStatus(id, req.status());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/customers")
    public ResponseEntity<List<AdminService.AdminCustomerDto>> listCustomers() {
        return ResponseEntity.ok(adminService.listCustomers());
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingService.BookingDto>> listBookings() {
        return ResponseEntity.ok(adminService.listAllBookings());
    }

    @GetMapping("/fare-rules")
    public ResponseEntity<List<FareRule>> listFareRules() {
        return ResponseEntity.ok(adminService.listFareRules());
    }

    @PutMapping("/fare-rules/{subType}")
    public ResponseEntity<FareRule> updateFareRule(@PathVariable VehicleSubType subType,
                                                   @RequestBody AdminService.UpdateFareRuleRequest req) {
        return ResponseEntity.ok(adminService.updateFareRule(subType, req));
    }

    @GetMapping("/sos")
    public ResponseEntity<List<BookingService.EmergencyEventDto>> listSos() {
        return ResponseEntity.ok(adminService.listSosEvents());
    }

    @PatchMapping("/sos/{id}")
    public ResponseEntity<Void> updateSos(@PathVariable Long id, @RequestBody SosStatusRequest req) {
        adminService.resolveSosEvent(id, req.status());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/lost-items")
    public ResponseEntity<List<BookingService.LostItemDto>> listLostItems() {
        return ResponseEntity.ok(adminService.listLostItems());
    }

    @PatchMapping("/lost-items/{id}")
    public ResponseEntity<Void> updateLostItem(@PathVariable Long id, @RequestBody LostItemUpdateRequest req) {
        adminService.updateLostItem(id, req.status(), req.resolutionNotes());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLog>> listAuditLogs() {
        return ResponseEntity.ok(adminService.listAuditLogs());
    }

    public record DriverStatusRequest(DriverAccountStatus status) {}
    public record SosStatusRequest(SosStatus status) {}
    public record LostItemUpdateRequest(LostItemStatus status, String resolutionNotes) {}
}
