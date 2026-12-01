package com.user_service.user_service.repository;

import com.user_service.user_service.entity.Credential;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CredentialRepository extends JpaRepository<Credential,Long> {
    Optional<Credential> findByUsername(String username);
}
