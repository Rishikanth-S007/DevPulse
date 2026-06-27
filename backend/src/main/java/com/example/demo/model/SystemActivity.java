package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Pattern;

@Entity
@Table(name = "system_activity")
public class SystemActivity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Pattern(regexp = "LOGIN|REPO_SYNC|SETTING_CHANGE|USER_UPDATE")
    private String activityType;
    private String description;
    private String performedBy;
    private LocalDateTime timestamp;
    public SystemActivity(){}
    public SystemActivity(String activityType,String description,String performedBy){
        this.timestamp=LocalDateTime.now();
        this.description=description;
        this.activityType=activityType;
        this.performedBy=performedBy;
    }
    
}