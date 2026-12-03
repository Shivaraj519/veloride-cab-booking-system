package com.veloride.domain.exception;

import org.springframework.http.HttpStatus;

public class InvalidStateTransitionException extends DomainException {
    public InvalidStateTransitionException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}
