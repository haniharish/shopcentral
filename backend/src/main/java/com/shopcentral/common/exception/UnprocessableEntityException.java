package com.shopcentral.common.exception;

import org.springframework.http.HttpStatus;

public class UnprocessableEntityException extends ShopCentralException {

    public UnprocessableEntityException(String code, String message) {
        super(HttpStatus.UNPROCESSABLE_ENTITY, code, message);
    }
}
