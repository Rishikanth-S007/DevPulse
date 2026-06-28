package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.PullRequest;

public interface PullRequestRepository extends JpaRepository<PullRequest,Long> {
    List<PullRequest>findByRepositoryId(Long repositoryId);
    long countByRepositoryIdAndStatus(Long)

}