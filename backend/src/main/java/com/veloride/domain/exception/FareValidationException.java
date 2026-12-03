package com.veloride.domain.exception;

import org.springframework.http.HttpStatus;

public class FareValidationException extends DomainException {
    public FareValidationException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }
}
