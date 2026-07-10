package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.PullRequest;
import com.example.demo.repository.PullRequestRepository;

@Service
public class PullRequestService {
    @Autowired
    private PullRequestRepository repository;

    public List<PullRequest> getAllPullRequests(){
        
    }
}
