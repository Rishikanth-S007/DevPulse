package com.example.demo.service;

import com.example.demo.exception.RepositoryConflictException;
import com.example.demo.exception.RepositoryNotFoundException;
import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RepositoryService {

    private final RepositoryRepository repositoryRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private boolean isPrivileged(User user) {
        return "ROLE_ADMIN".equals(user.getRole()) || "ROLE_MANAGER".equals(user.getRole());
    }

    public Repository saveRepository(Repository repository) {
        User user = getCurrentUser();
        repository.setUser(user);
        try {
            return repositoryRepository.save(repository);
        } catch (DataIntegrityViolationException ex) {
            throw new RepositoryConflictException("Repository with this URL already exists");
        }
    }

    public List<Repository> getAllRepositories() {
        return repositoryRepository.findAll();
    }

    public Repository getRepositoryById(Long id) {
        return repositoryRepository.findById(id)
                .orElseThrow(() -> new RepositoryNotFoundException("Repository not found with id: " + id));
    }

    public List<Repository> getOwnedRepositories() {
        User user = getCurrentUser();
        if (isPrivileged(user)) {
            return repositoryRepository.findAll();
        }
        return repositoryRepository.findByUser(user);
    }

    public Repository updateRepository(Long id, Repository repositoryDetails) {
        Repository repository = getRepositoryById(id);
        User currentUser = getCurrentUser();

        boolean isOwner = repository.getUser() != null
                && repository.getUser().getId().equals(currentUser.getId());

        if (!isPrivileged(currentUser) && !isOwner) {
            throw new RuntimeException("You do not have permission to update this repository");
        }

        repository.setRepoName(repositoryDetails.getRepoName());
        repository.setPlatform(repositoryDetails.getPlatform());
        repository.setOwner(repositoryDetails.getOwner());
        repository.setRepoUrl(repositoryDetails.getRepoUrl());

        return repositoryRepository.save(repository);
    }

    public void deleteRepository(Long id) {
        Repository repository = repositoryRepository.findById(id)
                .orElseThrow(() -> new RepositoryNotFoundException("Repository not found"));

        User currentUser = getCurrentUser();

        boolean isOwner = repository.getUser() != null
                && repository.getUser().getId().equals(currentUser.getId());

        if (!isPrivileged(currentUser) && !isOwner) {
            throw new RuntimeException("You do not have permission to delete this repository");
        }

        repositoryRepository.deleteById(id);
    }
}
