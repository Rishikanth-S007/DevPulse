package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.CommitActivity;

public interface CommitActivityRepository extends JpaRepository<CommitActivity,Long> {
    List<CommitActivity>findByRepositoryId(Long repositoryId);
    long countByRepositoryId(Long repositoryId);
    long countByAuthor(String author);
}