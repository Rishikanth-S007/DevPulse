package com.example.demo.model;

import java.time.LocalDateTime;

public class PullRequest {
    private Long id;
    private String title;
    private String description;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime mergedAt;
    private Repository repository;
    private  createdBy;
}