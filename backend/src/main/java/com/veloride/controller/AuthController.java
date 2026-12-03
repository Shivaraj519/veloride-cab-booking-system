package com.veloride.controller;

import com.veloride.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register/customer")
    public ResponseEntity<AuthService.AuthResponse> registerCustomer(@RequestBody AuthService.RegisterCustomerRequest req) {
        return ResponseEntity.ok(authService.registerCustomer(req));
    }

    @PostMapping("/register/driver")
    public ResponseEntity<AuthService.AuthResponse> registerDriver(@RequestBody AuthService.RegisterDriverRequest req) {
        return ResponseEntity.ok(authService.registerDriver(req));
    }

    @PostMapping("/register/admin")
    public ResponseEntity<AuthService.AuthResponse> registerAdmin(@RequestBody AuthService.RegisterAdminRequest req) {
        return ResponseEntity.ok(authService.registerAdmin(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthService.AuthResponse> login(@RequestBody AuthService.LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthService.UserProfileDto> me(Authentication auth) {
        return ResponseEntity.ok(authService.getProfile(auth.getName()));
    }

    @PutMapping("/me")
    public ResponseEntity<AuthService.UserProfileDto> updateMe(Authentication auth,
                                                               @RequestBody AuthService.UpdateProfileRequest req) {
        return ResponseEntity.ok(authService.updateProfile(auth.getName(), req));
    }
}
