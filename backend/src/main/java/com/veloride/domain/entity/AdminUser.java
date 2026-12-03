package com.veloride.domain.entity;

import com.veloride.domain.enums.UserRole;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "admins")
@PrimaryKeyJoinColumn(name = "id")
public class AdminUser extends User {

    @Column(nullable = false, length = 64)
    private String department = "Operations";

    protected AdminUser() {
    }

    public AdminUser(String fullName, String email, String phone, String passwordHash, String department) {
        super(fullName, email, phone, passwordHash, UserRole.ADMIN);
        this.department = department != null ? department : "Operations";
    }

    @Override
    public String getDashboardPath() {
        return "/admin";
    }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
}
