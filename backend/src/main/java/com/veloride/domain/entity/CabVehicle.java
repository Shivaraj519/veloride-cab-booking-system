package com.veloride.domain.entity;

import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("CAB")
public class CabVehicle extends Vehicle {

    protected CabVehicle() {
    }

    public CabVehicle(Driver driver, VehicleSubType subType, String registrationNumber, String modelName, String color, boolean acAvailable) {
        super(driver, VehicleCategory.CAB, subType, registrationNumber, modelName, color, subType.getMaxPassengers(), false, acAvailable);
    }

    @Override
    public String getVehicleSummary() {
        return getColor() + " " + getModelName() + " (" + getSubType().name() + ", " + getCapacity() + " Seats" + (isAcAvailable() ? ", AC" : "") + ")";
    }
}
