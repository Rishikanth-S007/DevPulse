package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IssueRequest {

    @NotBlank
    @Size(max = 200)
    private String title;

    // Optional on create (defaults to OPEN) and on update (left unchanged).
    @Pattern(regexp = "OPEN|CLOSED")
    private String status;

    // Optional on create (defaults to MEDIUM) and on update (left unchanged).
    @Pattern(regexp = "LOW|MEDIUM|HIGH")
    private String priority;

    // Used on create only.
    private Long repositoryId;

    // Used on create only, and only by admins and managers. Everyone else is the assignee.
    private Long assigneeId;
}
