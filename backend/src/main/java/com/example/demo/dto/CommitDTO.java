package com.example.demo.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommitDTO {

    private String message;
    private String commitHash;
    private Long repositoryId;
    private String author;
}
