package com.shopcentral.user.service;

import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.user.dto.UpdateProfileRequest;
import com.shopcentral.user.dto.UserResponse;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.mapper.UserMapper;
import com.shopcentral.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserProfileService(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Transactional(readOnly = true)
    public UserResponse fetchCurrentProfile(Long accountId) {
        UserEntity member = userRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("ShopCentral member not found"));
        return userMapper.toUserResponse(member);
    }

    @Transactional
    public UserResponse saveProfileChanges(Long accountId, UpdateProfileRequest payload) {
        UserEntity member = userRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("ShopCentral member not found"));
        member.setFullName(payload.fullName().trim());
        String sanitizedPhone = payload.phone() != null ? payload.phone().trim() : "";
        member.setPhoneNumber(sanitizedPhone.isEmpty() ? null : sanitizedPhone);
        return userMapper.toUserResponse(userRepository.save(member));
    }
}
