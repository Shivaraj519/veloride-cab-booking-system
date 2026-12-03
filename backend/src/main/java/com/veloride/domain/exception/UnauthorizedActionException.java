package com.veloride.domain.exception;

import org.springframework.http.HttpStatus;

public class UnauthorizedActionException extends DomainException {
    public UnauthorizedActionException(String message) {
        super(message, HttpStatus.FORBIDDEN);
    }
}
