package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PullRequestDTO {
    @NotBlank
    @Size(max = 200)
    private String title;
    private String description;
    @NotNull
    private Long repositoryId;
}
