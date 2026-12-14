package com.shopcentral;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ShopCentralApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShopCentralApplication.class, args);
    }
}
