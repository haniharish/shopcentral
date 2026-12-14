package com.shopcentral.common.exception;

import org.springframework.http.HttpStatus;

public class InvalidOrderStateException extends ShopCentralException {

    public InvalidOrderStateException(String message) {
        super(HttpStatus.BAD_REQUEST, "INVALID_ORDER_STATE", message);
    }
}
