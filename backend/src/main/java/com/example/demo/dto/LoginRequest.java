package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;



public class LoginRequest {
    @NotBlank
    private String username;
    @NotBlank
    private String password;
    
}