package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Pattern;

public class PullRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private String description;
    @Pattern(regexp = "OPEN|MERGED|REJECTED|REVIEWING")
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime mergedAt;
    private Repository repository;
    private User createdBy;

    public PullRequest(){
        this.createdAt=LocalDateTime.now();
    }
}