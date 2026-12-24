package com.example.demo.security;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.testng.annotations.Test;

import static org.testng.Assert.assertEquals;
import static org.testng.Assert.assertFalse;
import static org.testng.Assert.assertThrows;
import static org.testng.Assert.assertTrue;

public class JwtUtilTest {

    private static final String SECRET = "a-test-secret-that-is-long-enough-0123456789";

    private static UserDetails user(String username) {
        return User.withUsername(username).password("irrelevant").roles("DEVELOPER").build();
    }

    @Test
    public void shortSecretFailsFast() {
        assertThrows(IllegalStateException.class, () -> new JwtUtil("too-short", 60_000L));
    }

    @Test
    public void missingSecretFailsFast() {
        assertThrows(IllegalStateException.class, () -> new JwtUtil("", 60_000L));
        assertThrows(IllegalStateException.class, () -> new JwtUtil(null, 60_000L));
    }

    @Test
    public void tokenRoundTripsUsername() {
        JwtUtil jwt = new JwtUtil(SECRET, 60_000L);
        UserDetails dev = user("demo.dev");
        String token = jwt.generateToken(dev);
        assertEquals(jwt.extractUsername(token), "demo.dev");
        assertTrue(jwt.validateToken(token, dev));
    }

    @Test
    public void tokenIsNotValidForAnotherUser() {
        JwtUtil jwt = new JwtUtil(SECRET, 60_000L);
        String token = jwt.generateToken(user("demo.dev"));
        assertFalse(jwt.validateToken(token, user("someone.else")));
    }

    @Test
    public void tokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtUtil(SECRET, 60_000L).generateToken(user("demo.dev"));
        JwtUtil other = new JwtUtil("a-different-secret-that-is-also-long-enough-99", 60_000L);
        // jjwt throws on a bad signature instead of returning false.
        assertThrows(JwtException.class, () -> other.extractUsername(token));
    }

    @Test
    public void expiredTokenIsRejected() {
        JwtUtil jwt = new JwtUtil(SECRET, -1_000L);
        String token = jwt.generateToken(user("demo.dev"));
        assertThrows(ExpiredJwtException.class, () -> jwt.extractUsername(token));
    }
}
