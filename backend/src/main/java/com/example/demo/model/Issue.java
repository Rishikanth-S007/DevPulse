package com.example.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "issues")
@Getter
@Setter
public class Issue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    @Pattern(regexp = "OPEN|CLOSED")
    private String status;
    @Pattern(regexp = "LOW|MEDIUM|HIGH")
    private String priority;
    @ManyToOne
    @JoinColumn(name = "repository_id")
    private Repository repository;
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User assignee;
}