package com.veloride.domain.enums;

public enum VehicleSubType {
    BIKE(VehicleCategory.BIKE, 1),
    AUTO(VehicleCategory.AUTO, 3),
    MINI(VehicleCategory.CAB, 4),
    SEDAN(VehicleCategory.CAB, 4),
    SUV(VehicleCategory.CAB, 6);

    private final VehicleCategory category;
    private final int maxPassengers;

    VehicleSubType(VehicleCategory category, int maxPassengers) {
        this.category = category;
        this.maxPassengers = maxPassengers;
    }

    public VehicleCategory getCategory() {
        return category;
    }

    public int getMaxPassengers() {
        return maxPassengers;
    }
}
