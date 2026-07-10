package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * CommitDTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommitDTO {
    
    private String message;
    private String commitHash;
    private Long repositoryId;
    private String author;
}