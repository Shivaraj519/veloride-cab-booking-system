package com.veloride.domain.enums;

import java.util.EnumSet;
import java.util.Set;

/**
 * Validated booking lifecycle state machine.
 */
public enum BookingStatus {
    SCHEDULED,
    REQUESTED,
    ACCEPTED,
    ARRIVING,
    ARRIVED,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED;

    public Set<BookingStatus> allowedNextStates() {
        return switch (this) {
            case SCHEDULED -> EnumSet.of(REQUESTED, CANCELLED);
            case REQUESTED -> EnumSet.of(ACCEPTED, CANCELLED);
            case ACCEPTED -> EnumSet.of(ARRIVING, ARRIVED, CANCELLED);
            case ARRIVING -> EnumSet.of(ARRIVED, CANCELLED);
            case ARRIVED -> EnumSet.of(IN_PROGRESS, CANCELLED);
            case IN_PROGRESS -> EnumSet.of(COMPLETED);
            case COMPLETED, CANCELLED -> EnumSet.noneOf(BookingStatus.class);
        };
    }

    public boolean canTransitionTo(BookingStatus target) {
        return allowedNextStates().contains(target);
    }
}
