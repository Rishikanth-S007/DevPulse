package com.example.demo.service;

import com.example.demo.dto.PullRequestDTO;
import com.example.demo.exception.ConflictException;
import com.example.demo.exception.NotFoundException;
import com.example.demo.model.PullRequest;
import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.PullRequestRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PullRequestService {

    private final PullRequestRepository pullRequestRepository;
    private final RepositoryRepository repositoryRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public PullRequest createPullRequest(PullRequestDTO dto) {
        Repository repository = repositoryRepository.findById(dto.getRepositoryId())
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        User currentUser = getCurrentUser();

        PullRequest pr = new PullRequest();
        pr.setTitle(dto.getTitle());
        pr.setDescription(dto.getDescription());
        pr.setRepository(repository);
        pr.setCreatedBy(currentUser);

        return pullRequestRepository.save(pr);
    }

    public List<PullRequest> getAllPullRequests() {
        User currentUser = getCurrentUser();
        if ("ROLE_DEVELOPER".equals(currentUser.getRole())) {
            return pullRequestRepository.findByCreatedBy(currentUser);
        }
        return pullRequestRepository.findAll();
    }

    private PullRequest findDecidable(Long id) {
        PullRequest pr = pullRequestRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Pull request not found"));
        if (!"OPEN".equals(pr.getStatus()) && !"REVIEWING".equals(pr.getStatus())) {
            throw new ConflictException("Pull request is already " + pr.getStatus().toLowerCase());
        }
        return pr;
    }

    public PullRequest mergePullRequest(Long id) {
        PullRequest pr = findDecidable(id);
        pr.setStatus("MERGED");
        pr.setMergedAt(LocalDateTime.now());
        return pullRequestRepository.save(pr);
    }

    public PullRequest rejectPullRequest(Long id) {
        PullRequest pr = findDecidable(id);
        pr.setStatus("REJECTED");
        return pullRequestRepository.save(pr);
    }
}
