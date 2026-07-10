package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
@Entity
@Table(name = "pull_requests")
@Data
public class PullRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private String description;
    @Pattern(regexp = "OPEN|MERGED|REJECTED|REVIEWING")
    private String status="OPEN";
    private LocalDateTime createdAt;
    private LocalDateTime mergedAt;
    @ManyToOne
    @JoinColumn(name = "repository_id")
    private Repository repository;
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User createdBy;

    public PullRequest(){
        this.createdAt=LocalDateTime.now();
    }
}