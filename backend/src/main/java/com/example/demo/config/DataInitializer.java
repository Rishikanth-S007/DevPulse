package com.example.demo.config;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Seeds exactly one ROLE_ADMIN account on startup, if none already exists.
// This is the only way an admin account gets created — registerUser() in
// AuthService refuses ROLE_ADMIN outright, so this is the single source of
// truth for admin credentials.
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${devpulse.admin.username:admin}")
    private String adminUsername;

    @Value("${devpulse.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${devpulse.admin.email:admin@devpulse.com}")
    private String adminEmail;

    @Value("${devpulse.admin.fullName:System Administrator}")
    private String adminFullName;

    @Override
    public void run(String... args) {
        if (userRepository.existsByUsername(adminUsername)) {
            return;
        }

        User admin = new User(
                adminUsername,
                adminEmail,
                passwordEncoder.encode(adminPassword),
                "ROLE_ADMIN",
                adminFullName
        );
        userRepository.save(admin);

        System.out.println("Seeded default admin account — username: " + adminUsername);
    }
}