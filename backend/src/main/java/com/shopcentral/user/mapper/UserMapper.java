package com.shopcentral.user.mapper;

import com.shopcentral.user.dto.AddressResponse;
import com.shopcentral.user.dto.UserResponse;
import com.shopcentral.user.entity.AddressEntity;
import com.shopcentral.user.entity.UserEntity;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toUserResponse(UserEntity entity) {
        return new UserResponse(
                entity.getId() != null ? entity.getId().toString() : null,
                entity.getFullName(),
                entity.getEmail(),
                entity.getPhoneNumber(),
                entity.getRole(),
                entity.isEnabled(),
                entity.getCreatedAt()
        );
    }

    public AddressResponse toAddressResponse(AddressEntity addressEntity) {
        return new AddressResponse(
                addressEntity.getId() != null ? addressEntity.getId().toString() : null,
                addressEntity.getLabel(),
                addressEntity.getRecipientName(),
                addressEntity.getPhone(),
                addressEntity.getAddressLine1(),
                addressEntity.getAddressLine2(),
                addressEntity.getCity(),
                addressEntity.getState(),
                addressEntity.getPostalCode(),
                addressEntity.getCountry(),
                addressEntity.isDefaultAddress()
        );
    }
}
