package com.example.demo.dto;

import com.example.demo.model.User;
import lombok.Getter;

// What the admin screen may see about a user. Never includes the password hash.
@Getter
public class UserSummary {

    private final Long id;
    private final String username;
    private final String email;
    private final String role;
    private final String fullName;

    public UserSummary(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.email = user.getEmail();
        this.role = user.getRole();
        this.fullName = user.getFullName();
    }
}
