package com.shopcentral.user.repository;

import com.shopcentral.user.entity.AddressEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<AddressEntity, Long> {

    List<AddressEntity> findByUserIdOrderByDefaultAddressDescCreatedAtAsc(Long userId);

    Optional<AddressEntity> findByIdAndUserId(Long id, Long userId);
}
