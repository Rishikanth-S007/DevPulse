package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RepositoryService {
    @Autowired
    private RepositoryRepository repositoryRepository;
    private UserRepository userRepository;

    private User getCurrentUser(){
        String username=SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
    }
    private boolean isPrivileged(User user){
        return "ROLE_ADMIN".equals(user.getRole()) || "ROLE_MANAGER".equals(user.getRole());
    }
    public Repository saveRepository(Repository repository){
        User user=getCurrentUser();
        repository.setUser(user);
        try{
            return repositoryRepository.save(repository);
        }
        catch(DataIntegrityViolationException ex){
            
        }
    }
    public List<Repository> getAllRepositories(){
        return repositoryRepository.findAll();
    }
    public Repository getRepositoryById(Long id){
        return repositoryRepository.findById(id).orElseThrow(() -> new RuntimeException("Repository not found with id"+id));
    }
    public List<Repository> getOwnedRepositories(){
        User user=getCurrentUser();
        if(isPrivileged(user)){
            return repositoryRepository.findAll();
        }
        return repositoryRepository.findByUser(user);
    }
    public Repository updateRepository(Long id,Repository repositoryDetails){
        Repository repository=getRepositoryById(id);
        User currentUser=getCurrentUser();

        boolean isOwner=repository.getUser()!=null && repository.getUser().getId().equals(currentUser.getId());
    }
}
