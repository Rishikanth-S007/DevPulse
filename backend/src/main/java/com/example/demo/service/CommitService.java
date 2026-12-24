package com.example.demo.service;

import com.example.demo.dto.CommitDTO;
import com.example.demo.exception.NotFoundException;
import com.example.demo.model.CommitActivity;
import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.CommitActivityRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommitService {

    private final CommitActivityRepository commitActivityRepository;
    private final RepositoryRepository repositoryRepository;
    private final UserRepository userRepository;

    public CommitActivity addCommit(CommitDTO dto) {
        Repository repository = repositoryRepository.findById(dto.getRepositoryId())
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        // Developers always record commits under their own username. Only managers and
        // admins may record one on behalf of someone else.
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User me = userRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("User not found"));
        boolean privileged = "ROLE_ADMIN".equals(me.getRole()) || "ROLE_MANAGER".equals(me.getRole());
        String author = (privileged && dto.getAuthor() != null && !dto.getAuthor().isBlank())
                ? dto.getAuthor()
                : me.getUsername();

        CommitActivity commit = new CommitActivity();
        commit.setMessage(dto.getMessage());
        commit.setAuthor(author);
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
