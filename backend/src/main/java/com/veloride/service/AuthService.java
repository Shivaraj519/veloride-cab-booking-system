package com.veloride.service;

import com.veloride.domain.entity.*;
import com.veloride.domain.enums.DriverAccountStatus;
import com.veloride.domain.enums.PaymentMethod;
import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import com.veloride.domain.exception.FareValidationException;
import com.veloride.domain.exception.ResourceNotFoundException;
import com.veloride.repository.*;
import com.veloride.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final AuditService auditService;

    public AuthService(UserRepository userRepository,
                       CustomerRepository customerRepository,
                       DriverRepository driverRepository,
                       VehicleRepository vehicleRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.auditService = auditService;
    }

    @Transactional
    public AuthResponse registerCustomer(RegisterCustomerRequest req) {
        validateUniqueUser(req.email(), req.phone());
        Customer customer = new Customer(
                req.fullName().trim(),
                req.email().trim().toLowerCase(),
                req.phone().trim(),
                passwordEncoder.encode(req.password())
        );
        customer.setEmergencyContactName(req.emergencyContactName());
        customer.setEmergencyContactPhone(req.emergencyContactPhone());
        Customer saved = customerRepository.save(customer);
        auditService.record(saved, "CUSTOMER_REGISTERED", "Customer", String.valueOf(saved.getId()), saved.getEmail());
        return buildAuthResponse(saved);
    }

    @Transactional
    public AuthResponse registerDriver(RegisterDriverRequest req) {
        validateUniqueUser(req.email(), req.phone());
        if (driverRepository.existsByLicenseNumber(req.licenseNumber().trim())) {
            throw new FareValidationException("License number is already registered.");
        }
        if (vehicleRepository.existsByRegistrationNumber(req.registrationNumber().trim().toUpperCase())) {
            throw new FareValidationException("Vehicle registration number is already registered.");
        }

        Driver driver = new Driver(
                req.fullName().trim(),
                req.email().trim().toLowerCase(),
                req.phone().trim(),
                passwordEncoder.encode(req.password()),
                req.licenseNumber().trim().toUpperCase()
        );
        driver.setAccountStatus(DriverAccountStatus.APPROVED);
        Driver savedDriver = driverRepository.save(driver);

        Vehicle vehicle = createVehicleForSubType(
                savedDriver,
                req.vehicleSubType(),
                req.registrationNumber().trim().toUpperCase(),
                req.modelName().trim(),
                req.color().trim(),
                req.acAvailable()
        );
        vehicleRepository.save(vehicle);
        savedDriver.setVehicle(vehicle);

        auditService.record(savedDriver, "DRIVER_REGISTERED", "Driver", String.valueOf(savedDriver.getId()), req.vehicleSubType().name());
        return buildAuthResponse(savedDriver);
    }

    @Transactional
    public AuthResponse registerAdmin(RegisterAdminRequest req) {
        validateUniqueUser(req.email(), req.phone());
        AdminUser admin = new AdminUser(
                req.fullName().trim(),
                req.email().trim().toLowerCase(),
                req.phone().trim(),
                passwordEncoder.encode(req.password()),
                req.department()
        );
        AdminUser saved = userRepository.save(admin);
        auditService.record(saved, "ADMIN_REGISTERED", "AdminUser", String.valueOf(saved.getId()), saved.getEmail());
        return buildAuthResponse(saved);
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return buildAuthResponse(user);
    }

    public UserProfileDto getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toProfileDto(user);
    }

    @Transactional
    public UserProfileDto updateProfile(String email, UpdateProfileRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
        }
        if (user instanceof Customer customer) {
            if (req.emergencyContactName() != null) {
                customer.setEmergencyContactName(req.emergencyContactName().trim());
            }
            if (req.emergencyContactPhone() != null) {
                customer.setEmergencyContactPhone(req.emergencyContactPhone().trim());
            }
            if (req.defaultPaymentMethod() != null) {
                customer.setDefaultPaymentMethod(req.defaultPaymentMethod());
            }
        }
        User saved = userRepository.save(user);
        return toProfileDto(saved);
    }

    private void validateUniqueUser(String email, String phone) {
        if (userRepository.existsByEmail(email.trim().toLowerCase())) {
            throw new FareValidationException("An account with this email already exists.");
        }
        if (userRepository.existsByPhone(phone.trim())) {
            throw new FareValidationException("An account with this phone number already exists.");
        }
    }

    private Vehicle createVehicleForSubType(Driver driver, VehicleSubType subType,
                                            String regNo, String model, String color, boolean ac) {
        if (subType.getCategory() == VehicleCategory.BIKE) {
            return new BikeVehicle(driver, regNo, model, color);
        }
        if (subType.getCategory() == VehicleCategory.AUTO) {
            return new AutoVehicle(driver, regNo, model, color);
        }
        return new CabVehicle(driver, subType, regNo, model, color, ac);
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toProfileDto(user));
    }

    public UserProfileDto toProfileDto(User user) {
        String emergencyName = null;
        String emergencyPhone = null;
        PaymentMethod defaultPm = null;
        if (user instanceof Customer c) {
            emergencyName = c.getEmergencyContactName();
            emergencyPhone = c.getEmergencyContactPhone();
            defaultPm = c.getDefaultPaymentMethod();
        }
        return new UserProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getDashboardPath(),
                emergencyName,
                emergencyPhone,
                defaultPm
        );
    }

    public record RegisterCustomerRequest(String fullName, String email, String phone, String password,
                                          String emergencyContactName, String emergencyContactPhone) {}

    public record RegisterDriverRequest(String fullName, String email, String phone, String password,
                                        String licenseNumber, VehicleSubType vehicleSubType,
                                        String registrationNumber, String modelName, String color, boolean acAvailable) {}

    public record RegisterAdminRequest(String fullName, String email, String phone, String password, String department) {}

    public record LoginRequest(String email, String password) {}

    public record UpdateProfileRequest(String fullName, String emergencyContactName,
                                       String emergencyContactPhone, PaymentMethod defaultPaymentMethod) {}

    public record UserProfileDto(Long id, String fullName, String email, String phone, String role,
                                 String dashboardPath, String emergencyContactName,
                                 String emergencyContactPhone, PaymentMethod defaultPaymentMethod) {}

    public record AuthResponse(String token, UserProfileDto user) {}
}
