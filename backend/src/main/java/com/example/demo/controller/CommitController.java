package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.CommitActivity;
import com.example.demo.service.CommitService;

@RestController
@RequestMapping("/api/commits")
public class CommitController {
    @Autowired
    private CommitService service;
    @GetMapping
    public List<CommitActivity> getAllCommits(){
        return service.getAllCommits();
    }

    @GetMapping("/{repoId}")
    public List<CommitActivity> getByRepoID(@PathVariable Long repoId){
        return service.getCommitsByRepo(repoId);
    }
    @PostMapping
    public 
}