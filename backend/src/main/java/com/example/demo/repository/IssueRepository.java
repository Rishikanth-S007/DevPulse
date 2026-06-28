package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.Issue;
import com.example.demo.model.User;

public interface IssueRepository extends JpaRepository<Issue,Long>{
    List<Issue>findByRepositoryId(Long repositoryId);
    long countByRepositoryIdAndStatus(Long repositoryId,String status);
    long countByStatus(String status);
    long countByAssigneeAndStatus(User assignee,String status);
}