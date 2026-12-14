package com.shopcentral.common.exception;

import org.springframework.http.HttpStatus;

public class InsufficientStockException extends ShopCentralException {

    public InsufficientStockException(String message) {
        super(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", message);
    }
}
