package com.shopcentral.user.service;

import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.user.dto.AddressRequest;
import com.shopcentral.user.dto.AddressResponse;
import com.shopcentral.user.entity.AddressEntity;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.mapper.UserMapper;
import com.shopcentral.user.repository.AddressRepository;
import com.shopcentral.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressBookService {

    private final AddressRepository addresses;
    private final UserRepository users;
    private final UserMapper mapper;

    public AddressBookService(AddressRepository addresses, UserRepository users, UserMapper mapper) {
        this.addresses = addresses;
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> listAddresses(Long userId) {
        return addresses.findByUserIdOrderByDefaultAddressDescCreatedAtAsc(userId).stream()
                .map(mapper::toAddressResponse)
                .toList();
    }

    @Transactional
    public AddressResponse addAddress(Long userId, AddressRequest req) {
        UserEntity owner = users.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("ShopCentral member not found"));
        List<AddressEntity> current = addresses.findByUserIdOrderByDefaultAddressDescCreatedAtAsc(userId);
        boolean markDefault = req.isDefault() || current.isEmpty();
        if (markDefault) {
            current.forEach(a -> a.setDefaultAddress(false));
        }

        AddressEntity record = new AddressEntity();
        record.setUser(owner);
        record.setLabel(req.label().trim());
        record.setRecipientName(req.recipientName().trim());
        record.setPhone(req.phone().trim());
        record.setAddressLine1(req.addressLine1().trim());
        record.setAddressLine2(req.addressLine2() == null || req.addressLine2().isBlank() ? null : req.addressLine2().trim());
        record.setCity(req.city().trim());
        record.setState(req.state().trim());
        record.setPostalCode(req.postalCode().trim());
        record.setCountry(req.country().trim());
        record.setDefaultAddress(markDefault);
        return mapper.toAddressResponse(addresses.save(record));
    }

    @Transactional
    public AddressResponse updateAddress(Long userId, Long addressId, AddressRequest req) {
        AddressEntity record = addresses.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved address not found"));
        if (req.isDefault() && !record.isDefaultAddress()) {
            addresses.findByUserIdOrderByDefaultAddressDescCreatedAtAsc(userId)
                    .forEach(a -> a.setDefaultAddress(false));
        }
        record.setLabel(req.label().trim());
        record.setRecipientName(req.recipientName().trim());
        record.setPhone(req.phone().trim());
        record.setAddressLine1(req.addressLine1().trim());
        record.setAddressLine2(req.addressLine2() == null || req.addressLine2().isBlank() ? null : req.addressLine2().trim());
        record.setCity(req.city().trim());
        record.setState(req.state().trim());
        record.setPostalCode(req.postalCode().trim());
        record.setCountry(req.country().trim());
        record.setDefaultAddress(req.isDefault());
        return mapper.toAddressResponse(addresses.save(record));
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        AddressEntity record = addresses.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved address not found"));
        boolean wasDefault = record.isDefaultAddress();
        addresses.delete(record);
        if (wasDefault) {
            addresses.findByUserIdOrderByDefaultAddressDescCreatedAtAsc(userId).stream()
                    .findFirst()
                    .ifPresent(next -> next.setDefaultAddress(true));
        }
    }
}
