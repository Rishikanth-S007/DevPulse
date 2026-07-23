package com.example.demo.service;

import com.example.demo.model.User;
import com.example.demo.repository.PullRequestRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final RepositoryRepository repositoryRepository;
    private final PullRequestRepository pullRequestRepository;

    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalRepositories", repositoryRepository.count());
        stats.put("pendingPRs", pullRequestRepository.countByStatus("OPEN"));
        stats.put("systemStatus", "Stable");
        return stats;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
