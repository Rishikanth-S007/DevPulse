package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;    
    @Column(unique = true)
    @NotBlank
    @Size(max = 50)
    private String username;
    @JsonIgnore
    @NotBlank
    @Size(max = 120)    
    private String password;
    @NotBlank   
    @Pattern(regexp = "ROLE_ADMIN|ROLE_DEVELOPER|ROLE_MANAGER")
    private String role;
    @NotBlank    
    private String fullName;
    @NotBlank
    @Email
    @Column(unique = true)    
    private String email;  
    public User(){}  
    public User(String username,String email,String password,String role,String fullName){
        this.username=username;
        this.email=email;
        this.password=password;
        this.role=role;
        this.fullName=fullName;
    }
}