package com.user_service.user_service.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;

@RequiredArgsConstructor
@Getter
public enum RoleBasedAuthority implements GrantedAuthority {

    ROLE_USER("USER"),
    ROLE_ADMIN("ADMIN");

    private final String role;

    @Override
    public String getAuthority() {
        return name();
    }
}