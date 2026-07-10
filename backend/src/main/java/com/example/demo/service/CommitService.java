package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.CommitActivity;
import com.example.demo.repository.CommitActivityRepository;

@Service
public class CommitService {
    @Autowired
    private CommitActivityRepository repository;

    public List<CommitActivity> getAllCommits(){
        return repository.findAll();
    }

    public List<CommitActivity> getCommitsByRepo(Long repoid){
        return repository.findByRepositoryId(repoid);
    }

    public 
}
