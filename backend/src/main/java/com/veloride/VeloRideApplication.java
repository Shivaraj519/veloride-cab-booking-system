package com.veloride;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class VeloRideApplication {
    public static void main(String[] args) {
        SpringApplication.run(VeloRideApplication.class, args);
    }
}
