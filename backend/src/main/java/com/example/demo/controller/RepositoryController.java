package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.service.RepositoryService;

@RestController
@RequestMapping("api/repositories")

public class RepositoryController {
    @Autowired
    RepositoryService repositoryService;
    @GetMapping()
    public ResponseEntity<List<Repository>> getAllRepositories(){

    }

}