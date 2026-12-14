package com.shopcentral.common.exception;

import org.springframework.http.HttpStatus;

public class ConflictException extends ShopCentralException {

    public ConflictException(String code, String message) {
        super(HttpStatus.CONFLICT, code, message);
    }
}
