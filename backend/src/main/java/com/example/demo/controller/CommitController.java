package com.example.demo.controller;

import com.example.demo.dto.CommitDTO;
import com.example.demo.model.CommitActivity;
import com.example.demo.service.CommitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/commits")
@RequiredArgsConstructor
public class CommitController {

    private final CommitService commitService;

    @GetMapping
    public List<CommitActivity> getAllCommits() {
        return commitService.getAllCommits();
    }

    @GetMapping("/{repoId}")
    public List<CommitActivity> getCommitsByRepo(@PathVariable Long repoId) {
        return commitService.getCommitsByRepo(repoId);
    }

    @PostMapping
    public CommitActivity addCommit(@Valid @RequestBody CommitDTO dto) {
        return commitService.addCommit(dto);
    }
}
