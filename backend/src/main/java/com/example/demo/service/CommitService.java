package com.example.demo.service;

import com.example.demo.dto.CommitDTO;
import com.example.demo.model.CommitActivity;
import com.example.demo.model.Repository;
import com.example.demo.repository.CommitActivityRepository;
import com.example.demo.repository.RepositoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommitService {

    private final CommitActivityRepository commitActivityRepository;
    private final RepositoryRepository repositoryRepository;

    public CommitActivity addCommit(CommitDTO dto) {
        Repository repository = repositoryRepository.findById(dto.getRepositoryId())
                .orElseThrow(() -> new RuntimeException("Repository not found"));

        CommitActivity commit = new CommitActivity();
        commit.setMessage(dto.getMessage());
        commit.setAuthor(dto.getAuthor());
        commit.setRepository(repository);

        String hash = dto.getCommitHash();
        if (hash == null || hash.isEmpty()) {
            hash = UUID.randomUUID().toString().substring(0, 8);
        }
        commit.setCommitHash(hash);

        commit.setCommitDate(LocalDateTime.now());
        commit.setStatus("PENDING");

        return commitActivityRepository.save(commit);
    }

    public List<CommitActivity> getAllCommits() {
        return commitActivityRepository.findAll();
    }

    public List<CommitActivity> getCommitsByRepo(Long repoId) {
        return commitActivityRepository.findByRepositoryId(repoId);
    }
}
