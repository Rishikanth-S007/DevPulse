package com.example.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "issues")
public class issue {
    private Long id;
    private String status;
    private String priority;
    private Repos status;
    private String status;
}