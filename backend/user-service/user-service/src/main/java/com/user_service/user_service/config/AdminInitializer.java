package com.user_service.user_service.config;

import com.user_service.user_service.entity.Credential;
import com.user_service.user_service.entity.RoleBasedAuthority;
import com.user_service.user_service.entity.User;
import com.user_service.user_service.repository.CredentialRepository;
import com.user_service.user_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CredentialRepository credentialRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.username}")
    private String adminUsername;

    @Value("${admin.password}")
    private String adminPassword;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.first-name}")
    private String adminFirstName;

    @Value("${admin.last-name}")
    private String adminLastName;

    @Value("${admin.phone}")
    private String adminPhone;

    @Override
    public void run(String... args) {

        if (credentialRepository.findByUsername(adminUsername).isPresent()) {
            System.out.println("Admin already exists.");
            return;
        }

        User admin = User.builder()
                .firstName(adminFirstName)
                .lastName(adminLastName)
                .email(adminEmail)
                .phone(adminPhone)
                .build();

        Credential credential = Credential.builder()
                .username(adminUsername)
                .password(passwordEncoder.encode(adminPassword))
                .roleBasedAuthority(RoleBasedAuthority.ROLE_ADMIN)
                .isEnabled(true)
                .isAccountNonExpired(true)
                .isAccountNonLocked(true)
                .isCredentialsNonExpired(true)
                .user(admin)
                .build();

        admin.setCredential(credential);

        userRepository.save(admin);

        System.out.println("=================================");
        System.out.println("ADMIN USER CREATED");
        System.out.println("Username: " + adminUsername);
        System.out.println("=================================");
    }
}