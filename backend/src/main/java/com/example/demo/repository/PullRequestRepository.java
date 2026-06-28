package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.PullRequest;
import com.example.demo.model.User;

public interface PullRequestRepository extends JpaRepository<PullRequest,Long> {
    List<PullRequest>findByRepositoryId(Long repositoryId);
    long countByRepositoryIdAndStatus(Long repositoryId,String status);
    long countByStatus(String status);
    List<PullRequest>findByCreatedBy(User user);
    long countByCreatedByAndStatus(User createdBy,String status);

}