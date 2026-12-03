package com.veloride.domain.entity;

import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import jakarta.persistence.*;

@Entity
@Table(name = "vehicle_categories")
public class VehicleCategoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true, length = 32)
    private VehicleSubType code;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private VehicleCategory category;

    @Column(name = "display_name", nullable = false, length = 64)
    private String displayName;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private int capacity;

    @Column(name = "image_path", nullable = false)
    private String imagePath;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public VehicleSubType getCode() { return code; }
    public VehicleCategory getCategory() { return category; }
    public String getDisplayName() { return displayName; }
    public String getDescription() { return description; }
    public int getCapacity() { return capacity; }
    public String getImagePath() { return imagePath; }
    public boolean isActive() { return active; }
}
