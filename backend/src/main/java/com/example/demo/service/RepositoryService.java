package com.example.demo.service;

import com.example.demo.exception.ForbiddenOperationException;
import com.example.demo.exception.RepositoryConflictException;
import com.example.demo.exception.RepositoryNotFoundException;
import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.CommitActivityRepository;
import com.example.demo.repository.IssueRepository;
import com.example.demo.repository.PullRequestRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

public interface RepositoryService {

    Repository saveRepository(Repository repository);

    List<Repository> getAllRepositories();

    Repository getRepositoryById(Long id);

    List<Repository> getOwnedRepositories();

    Repository updateRepository(Long id, Repository repositoryDetails);

    void deleteRepository(Long id);
}

@Service
@RequiredArgsConstructor
class RepositoryServiceImpl implements RepositoryService {

    private final RepositoryRepository repositoryRepository;
    private final UserRepository userRepository;
    private final CommitActivityRepository commitActivityRepository;
    private final IssueRepository issueRepository;
    private final PullRequestRepository pullRequestRepository;

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private boolean isPrivileged(User user) {
        return "ROLE_ADMIN".equals(user.getRole()) || "ROLE_MANAGER".equals(user.getRole());
    }

    @Override
    public Repository saveRepository(Repository repository) {
        User user = getCurrentUser();
        repository.setUser(user);
        try {
            return repositoryRepository.save(repository);
        } catch (DataIntegrityViolationException ex) {
            throw new RepositoryConflictException("Repository with this URL already exists");
        }
    }

    @Override
    public List<Repository> getAllRepositories() {
        return repositoryRepository.findAll();
    }

    @Override
    public Repository getRepositoryById(Long id) {
        return repositoryRepository.findById(id)
                .orElseThrow(() -> new RepositoryNotFoundException("Repository not found with id: " + id));
    }

    @Override
    public List<Repository> getOwnedRepositories() {
        User user = getCurrentUser();
        if (isPrivileged(user)) {
            return repositoryRepository.findAll();
        }
        return repositoryRepository.findByUser(user);
    }

    @Override
    public Repository updateRepository(Long id, Repository repositoryDetails) {
        Repository repository = getRepositoryById(id);
        User currentUser = getCurrentUser();

        boolean isOwner = repository.getUser() != null
                && repository.getUser().getId().equals(currentUser.getId());

        if (!isPrivileged(currentUser) && !isOwner) {
            throw new ForbiddenOperationException("You do not have permission to update this repository");
        }

        repository.setRepoName(repositoryDetails.getRepoName());
        repository.setPlatform(repositoryDetails.getPlatform());
        repository.setOwner(repositoryDetails.getOwner());
        repository.setRepoUrl(repositoryDetails.getRepoUrl());

        return repositoryRepository.save(repository);
    }

    @Override
    public void deleteRepository(Long id) {
        Repository repository = repositoryRepository.findById(id)
                .orElseThrow(() -> new RepositoryNotFoundException("Repository not found"));

        User currentUser = getCurrentUser();

        boolean isOwner = repository.getUser() != null
                && repository.getUser().getId().equals(currentUser.getId());

        if (!isPrivileged(currentUser) && !isOwner) {
            throw new ForbiddenOperationException("You do not have permission to delete this repository");
        }

        // Remove dependent records first — MySQL's foreign key constraints reject
        // deleting a repository that still has commits/issues/PRs pointing at it.
        commitActivityRepository.deleteAll(commitActivityRepository.findByRepositoryId(id));
        issueRepository.deleteAll(issueRepository.findByRepositoryId(id));
        pullRequestRepository.deleteAll(pullRequestRepository.findByRepositoryId(id));

        repositoryRepository.deleteById(id);
    }
}