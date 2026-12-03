package com.veloride;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RideFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void endToEndBookingAssignmentPinAndAdminAuthFlow() throws Exception {
        // 1. Register Customer
        MvcResult custRes = mockMvc.perform(post("/api/v1/auth/register/customer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Aarav Mehta",
                                  "email": "aarav@example.com",
                                  "phone": "+919800000001",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String customerToken = objectMapper.readTree(custRes.getResponse().getContentAsString()).get("token").asText();

        // 2. Register Driver (SEDAN) and go online
        MvcResult drvRes = mockMvc.perform(post("/api/v1/auth/register/driver")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Rohan Kumar",
                                  "email": "rohan@example.com",
                                  "phone": "+919800000002",
                                  "password": "password123",
                                  "licenseNumber": "KA0120230001",
                                  "vehicleSubType": "SEDAN",
                                  "registrationNumber": "KA01AB9999",
                                  "modelName": "Dzire",
                                  "color": "White",
                                  "acAvailable": true
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String driverToken = objectMapper.readTree(drvRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(post("/api/v1/driver/availability")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"online\": true}"))
                .andExpect(status().isOk());

        // 3. Customer estimates fares
        mockMvc.perform(get("/api/v1/fares/estimate?distanceKm=8.5&durationMinutes=22"))
                .andExpect(status().isOk());

        // 4. Customer creates SEDAN booking -> auto-assigned to online driver
        MvcResult bookRes = mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "vehicleSubType": "SEDAN",
                                  "pickupAddress": "MG Road, Bengaluru",
                                  "pickupLat": 12.9756,
                                  "pickupLng": 77.6066,
                                  "destinationAddress": "Indiranagar, Bengaluru",
                                  "destinationLat": 12.9784,
                                  "destinationLng": 77.6408,
                                  "distanceKm": 8.5,
                                  "durationMinutes": 22,
                                  "distanceEstimated": false,
                                  "paymentMethod": "UPI",
                                  "splitCount": 2,
                                  "quietRide": true,
                                  "extraLuggage": false,
                                  "acPreferred": true,
                                  "accessibilityNeeded": false
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode bookingJson = objectMapper.readTree(bookRes.getResponse().getContentAsString());
        long bookingId = bookingJson.get("id").asLong();
        String ridePin = bookingJson.get("ridePin").asText();
        assertEquals("ACCEPTED", bookingJson.get("status").asText());
        assertNotNull(bookingJson.get("driver").get("fullName").asText());

        // 5. Driver transitions ARRIVED -> fails wrong PIN -> succeeds real PIN -> COMPLETED
        mockMvc.perform(post("/api/v1/driver/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"ARRIVED\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/driver/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"IN_PROGRESS\", \"ridePin\": \"0000\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/driver/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"IN_PROGRESS\", \"ridePin\": \"" + ridePin + "\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/driver/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"COMPLETED\"}"))
                .andExpect(status().isOk());

        // 6. Customer cannot access Admin endpoint; Admin can
        mockMvc.perform(get("/api/v1/admin/overview")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        MvcResult adminRes = mockMvc.perform(post("/api/v1/auth/register/admin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Platform Admin",
                                  "email": "admin@veloride.example",
                                  "phone": "+919800000003",
                                  "password": "password123",
                                  "department": "Operations"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/v1/admin/overview")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
