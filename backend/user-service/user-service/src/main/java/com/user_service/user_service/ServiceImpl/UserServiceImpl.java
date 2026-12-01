package com.user_service.user_service.ServiceImpl;

import com.user_service.user_service.dto.LoginRequest;
import com.user_service.user_service.dto.RegisterRequest;
import com.user_service.user_service.dto.UserResponse;
import com.user_service.user_service.entity.Credential;
import com.user_service.user_service.entity.RoleBasedAuthority;
import com.user_service.user_service.entity.User;
import com.user_service.user_service.exception.ResourceNotFoundException;
import com.user_service.user_service.exception.UserAlreadyExistsException;
import com.user_service.user_service.repository.CredentialRepository;
import com.user_service.user_service.repository.UserRepository;
import com.user_service.user_service.security.JwtService;
import com.user_service.user_service.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final CredentialRepository credentialRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;


    // =========================
    // REGISTER
    // =========================
    @Override
    public UserResponse register(RegisterRequest request) {

        // Check email
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("Email already exists");
        }

        // Check username
        if (credentialRepository
                .findByUsername(request.getUsername())
                .isPresent()) {

            throw new UserAlreadyExistsException(
                    "Username already exists"
            );
        }


        // Create User
        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .build();


        // Create Credential
        Credential credential = Credential.builder()
                .username(request.getUsername())
                .password(
                        passwordEncoder.encode(request.getPassword())
                )
                .roleBasedAuthority(RoleBasedAuthority.ROLE_USER)
                .isEnabled(true)
                .isAccountNonExpired(true)
                .isAccountNonLocked(true)
                .isCredentialsNonExpired(true)
                .build();


        // Establish relationship
        user.setCredential(credential);
        credential.setUser(user);


        // Save user + credential
        User savedUser = userRepository.save(user);


        // Response
        return UserResponse.builder()
                .userId(savedUser.getUserId())
                .firstname(savedUser.getFirstName())
                .lastname(savedUser.getLastName())
                .email(savedUser.getEmail())
                .phone(savedUser.getPhone())
                .build();
    }


    // =========================
    // LOGIN
    // =========================
    @Override
    public String login(LoginRequest request) {

        Credential credential = credentialRepository
                .findByUsername(request.getUsername())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );


        // Check password
        if (!passwordEncoder.matches(
                request.getPassword(),
                credential.getPassword())) {

            throw new RuntimeException(
                    "Invalid username or password"
            );
        }


        // Generate JWT
        return jwtService.generateToken(credential);
    }


    // =========================
    // GET USER BY ID
    // =========================
    @Override
    public UserResponse getUserById(Long id) {

        User user = userRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return UserResponse.builder()
                .userId(user.getUserId())
                .firstname(user.getFirstName())
                .lastname(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .build();
    }


    // =========================
    // GET USER BY EMAIL
    // =========================
    @Override
    public UserResponse getUserByEmail(String email) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return UserResponse.builder()
                .userId(user.getUserId())
                .firstname(user.getFirstName())
                .lastname(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .build();
    }
}