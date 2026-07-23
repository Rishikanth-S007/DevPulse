package com.example.demo.service;

import com.example.demo.model.User;
import com.example.demo.repository.CommitActivityRepository;
import com.example.demo.repository.IssueRepository;
import com.example.demo.repository.PullRequestRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductivityService {

    private final UserRepository userRepository;
    private final CommitActivityRepository commitActivityRepository;
    private final PullRequestRepository pullRequestRepository;
    private final IssueRepository issueRepository;

    private Map<String, Object> calculateScoreForUser(User user) {
        long commits = commitActivityRepository.countByAuthor(user.getUsername());
        long mergedPrs = pullRequestRepository.countByCreatedByAndStatus(user, "MERGED");
        long resolvedIssues = issueRepository.countByAssigneeAndStatus(user, "CLOSED");

        double totalScore = (commits * 0.4) + (mergedPrs * 0.4) + (resolvedIssues * 0.2);

        Map<String, Object> result = new HashMap<>();
        result.put("username", user.getUsername());
        result.put("fullName", user.getFullName());
        result.put("commits", commits);
        result.put("mergedPrs", mergedPrs);
        result.put("resolvedIssues", resolvedIssues);
        result.put("totalScore", totalScore);
        return result;
    }

    public List<Map<String, Object>> getAllDeveloperScores() {
        return userRepository.findAll().stream()
                .filter(u -> "ROLE_DEVELOPER".equals(u.getRole()))
                .map(this::calculateScoreForUser)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getMyScore() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return calculateScoreForUser(user);
    }
}
