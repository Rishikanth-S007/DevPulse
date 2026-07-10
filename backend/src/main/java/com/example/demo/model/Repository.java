package com.example.demo.model;

import java.time.LocalDateTime;


import jakarta.persistence.Column;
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
@Table(name = "repositories")
@Data
public class Repository {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "repo_name",nullable = false)
    private String repoName;
    @Column(name = "platform",nullable = false)
    @Pattern(regexp = "GITHUB|GITLAB")
    private String platform;
    @Column(name = "owner",nullable = false)
    private String owner;
    @Column(name = "repo_url",nullable = false,unique = true)
    private String repoUrl;
    private LocalDateTime createdAt;
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    public Repository(){
        this.createdAt=LocalDateTime.now();
    }
}
