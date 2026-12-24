package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommitDTO {
    @NotBlank
    @Size(max = 500)
    private String message;
    private String commitHash;
    @NotNull
    private Long repositoryId;
    // Honoured only for admins and managers; developers always record under their own username.
    private String author;
}
