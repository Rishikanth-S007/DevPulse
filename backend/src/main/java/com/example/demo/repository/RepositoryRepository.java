package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.demo.model.Repository;

public interface RepositoryRepository extends JpaRepository<Repository,Long>{
    List<Repository>findByUser(User user);
    @Query("SELECT r FROM Repository r WHERE r.repoName LIKE %:name%")
    
}
