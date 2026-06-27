package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "repositories")
public class Repository {
    @
    private Long id;
    private String repoName;
    private String platform;
    private String owner;
    private String repoUrl;
    private LocalDateTime createdAt;
    private user;
}
