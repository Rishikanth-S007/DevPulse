package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
// @NoArgsConstructor
@AllArgsConstructor
@Table(name = "analytics_reports")
public class AnalyticsReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Pattern(regexp = "TEAM|REPOSITORY|ACTIVITY")
    private String reportType;
    private LocalDateTime generatedAt;
    @Column(columnDefinition = "TEXT")
    private String summary;
    public AnalyticsReport(){
        this.generatedAt=LocalDateTime.now();
    }
    
}