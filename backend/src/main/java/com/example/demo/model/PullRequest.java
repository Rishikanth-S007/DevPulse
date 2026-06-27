package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Pattern;
@Entity
@Table(name = "pull_requests")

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
    @ManyToOne
    private Repository repository;
    @ManyToOne
    private User createdBy;

    public PullRequest(){
        this.createdAt=LocalDateTime.now();
    }
}