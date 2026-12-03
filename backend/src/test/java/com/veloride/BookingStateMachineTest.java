package com.veloride;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.enums.BookingStatus;
import com.veloride.domain.exception.InvalidStateTransitionException;
import com.veloride.domain.exception.UnauthorizedActionException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BookingStateMachineTest {

    @Test
    void enforcesRidePinAndValidTransitions() {
        Booking booking = new Booking();
        booking.setStatus(BookingStatus.ARRIVED);
        booking.setRidePin("4829");

        assertThrows(UnauthorizedActionException.class,
                () -> booking.transitionTo(BookingStatus.IN_PROGRESS, "0000"));

        booking.transitionTo(BookingStatus.IN_PROGRESS, "4829");
        assertEquals(BookingStatus.IN_PROGRESS, booking.getStatus());

        assertThrows(InvalidStateTransitionException.class,
                () -> booking.cancel("Too late"));

        booking.transitionTo(BookingStatus.COMPLETED, null);
        assertEquals(BookingStatus.COMPLETED, booking.getStatus());
    }
}
