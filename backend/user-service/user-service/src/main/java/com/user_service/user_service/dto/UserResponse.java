package com.user_service.user_service.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserResponse {

    private Long userId;
    private String firstname;
    private String lastname;
    private String email;
    private String phone;
}
