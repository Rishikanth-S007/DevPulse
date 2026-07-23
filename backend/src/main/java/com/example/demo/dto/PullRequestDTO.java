package com.example.demo.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PullRequestDTO {

    private String title;
    private String description;
    private Long repositoryId;
}
