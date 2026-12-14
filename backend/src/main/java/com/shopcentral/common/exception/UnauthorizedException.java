package com.shopcentral.common.exception;

import org.springframework.http.HttpStatus;

public class UnauthorizedException extends ShopCentralException {

    public UnauthorizedException(String code, String message) {
        super(HttpStatus.UNAUTHORIZED, code, message);
    }
}
