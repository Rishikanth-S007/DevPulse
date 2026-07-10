package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
// import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Repository;
import com.example.demo.service.RepositoryService;

@RestController
@RequestMapping("api/repositories")

public class RepositoryController {
    @Autowired
    RepositoryService repositoryService;

    @GetMapping
    public ResponseEntity<List<Repository>> getAllRepositories(){
        return ResponseEntity.status(HttpStatus.OK).body(repositoryService.getAllRepositories());
    }
    @GetMapping("/{id}")
    public ResponseEntity<Repository>getById(@PathVariable Long id){
        return ResponseEntity.status(HttpStatus.OK).body(repositoryService.getRepositoryById(id));
    }

    @PostMapping
    public ResponseEntity<String> createRepository(@RequestBody Repository repository){
        repositoryService.saveRepository(repository);
        return ResponseEntity.status(HttpStatus.CREATED).body("Repository created sucessfully");
    }
}