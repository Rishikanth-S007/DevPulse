package com.example.demo.model;

import java.time.LocalDateTime;

import org.hibernate.validator.constraints.ru.INN;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Pattern;

@Entity
@Table(name = "repositories")
public class Repository {
    @Id
    @GeneratedValue(GenerationType.IDENTITY)
    private Long id;
    @Column(name = "repo_name",nullable = false)
    private String repoName;
    @Column(name = "platform",nullable = false)
    @Pattern(regexp = "GITHUB")
    private String platform;
    private String owner;
    private String repoUrl;
    private LocalDateTime createdAt;
    private user;
}
