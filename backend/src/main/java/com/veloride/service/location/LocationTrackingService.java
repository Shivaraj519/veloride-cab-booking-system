package com.veloride.service.location;

import java.time.Instant;

public interface LocationTrackingService {
    LocationBroadcastDto recordAndBroadcast(Long driverId, Long bookingId, double latitude, double longitude, Double heading, Double speedKmh);

    record LocationBroadcastDto(
            Long bookingId,
            Long driverId,
            double latitude,
            double longitude,
            Double heading,
            Double speedKmh,
            Instant recordedAt,
            boolean trackingActive
    ) {}
}
