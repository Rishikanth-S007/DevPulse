package com.example.demo.config;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Seeds one ROLE_ADMIN account on startup, but only when ADMIN_PASSWORD is set.
// There is no built-in default password: without the variable no administrator is created.
// The demo profile has its own seeder (DemoDataSeeder), so this one is skipped there.
@Slf4j
@Component
@Profile("!demo")
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${devpulse.admin.username:admin}")
    private String adminUsername;

    @Value("${devpulse.admin.password:}")
    private String adminPassword;

    @Value("${devpulse.admin.email:admin@devpulse.local}")
    private String adminEmail;

    @Value("${devpulse.admin.fullName:System Administrator}")
    private String adminFullName;

    @Override
    public void run(String... args) {
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("ADMIN_PASSWORD is not set, so no administrator account was seeded.");
            return;
        }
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
        log.info("Seeded administrator account '{}'.", adminUsername);
    }
}
