package com.example.demo.model;

import java.time.LocalDateTime;
import java.util.UUID;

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
@Table(name = "commit_activities")
@Getter
@Setter

public class CommitActivity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String commitHash;

    private String message;

    private String author;

    private LocalDateTime commitDate;
    @Pattern(regexp = "PENDING|VERIFIED|REJECTED")
    private String status="PENDING";
    @ManyToOne
    @JoinColumn(name = "repository_id")
    private Repository repository;

    public CommitActivity(){
        this.commitDate=LocalDateTime.now();
        this.commitHash=UUID.randomUUID().toString().replace("-", "").substring(0,8);
    }
}
