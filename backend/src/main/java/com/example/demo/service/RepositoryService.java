package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.Repository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;

@Service
public class RepositoryService {
    @Autowired
    private RepositoryRepository repo;
    private UserRepository userRepository;

    public List<Repository> getAllRepositories(){
        return repo.findAll();
    }
    public Repository getRepositoryById(Long id){
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Repository not found with id"+id));
    }
    public void saveRepository(Repository repository){
        repo.save(repository);
    }
}
