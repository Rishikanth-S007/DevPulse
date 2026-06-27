package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "analytics_reports")
public class AnalyticsReport {
    @Id
    
    private Long id;
    private String reportType;
    private LocalDateTime generatedAt;
    private String summary;
    
}