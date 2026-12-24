package com.example.demo.service;

import com.example.demo.dto.RegisterRequest;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;
import org.mockito.ArgumentCaptor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.testng.annotations.Test;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.testng.Assert.assertEquals;

public class AuthServiceTest {

    @Test
    public void requestedManagerRoleIsStoredAsDeveloper() {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(users.existsByUsername(any())).thenReturn(false);
        when(users.existsByEmail(any())).thenReturn(false);
        when(encoder.encode(any())).thenReturn("hashed");
        when(users.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthService service = new AuthService(
                mock(AuthenticationManager.class), users, encoder, mock(JwtUtil.class));

        RegisterRequest request = new RegisterRequest();
        request.setUsername("mallory");
        request.setEmail("mallory@example.com");
        request.setPassword("a-long-password");
        request.setFullName("Mallory");
        request.setRole("ROLE_MANAGER");
        service.registerUser(request);

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(users).save(saved.capture());
        assertEquals(saved.getValue().getRole(), "ROLE_DEVELOPER");
    }
}
