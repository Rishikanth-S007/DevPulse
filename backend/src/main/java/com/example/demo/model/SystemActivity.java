package com.example.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "system_activity")
public class SystemActivity {
    private Long id;
    private String activityType;
    private String description;
    private String performedBy;
    private LocalDateTime timeStamp;
    
}