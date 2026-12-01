package com.user_service.user_service.service;

import com.user_service.user_service.dto.LoginRequest;
import com.user_service.user_service.dto.RegisterRequest;
import com.user_service.user_service.dto.UserResponse;

public interface UserService {

    UserResponse register(RegisterRequest request);

    String login(LoginRequest loginRequest);

    UserResponse getUserById(Long id);

    UserResponse getUserByEmail(String email);
}
