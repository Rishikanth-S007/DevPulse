package com.example.demo.service;

import com.example.demo.repository.PullRequestRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final UserRepository userRepository;
    private final RepositoryRepository repositoryRepository;
    private final PullRequestRepository pullRequestRepository;

    public List<Map<String, Object>> getTeamReports() {
        long userCount = userRepository.count();

        Map<String, Object> report = new HashMap<>();
        report.put("id", 1L);
        report.put("reportType", "TEAM");
        report.put("generatedAt", LocalDateTime.now());
        report.put("summary", "System-wide team participation analysis. Total registered users: "
                + userCount + ". Active contributors monitored: " + userCount + ".");

        return List.of(report);
    }

    public List<Map<String, Object>> getRepositoryReports() {
        long repoCount = repositoryRepository.count();

        Map<String, Object> report = new HashMap<>();
        report.put("id", 2L);
        report.put("reportType", "REPOSITORY");
        report.put("generatedAt", LocalDateTime.now());
        report.put("summary", "Portfolio overview for " + repoCount
                + " managed repositories. Platform distribution: GitHub/GitLab integrated.");

        return List.of(report);
    }

    public List<Map<String, Object>> getActivityReports() {
        long mergedCount = pullRequestRepository.countByStatus("MERGED");

        Map<String, Object> report = new HashMap<>();
        report.put("id", 3L);
        report.put("reportType", "ACTIVITY");
        report.put("generatedAt", LocalDateTime.now());
        report.put("summary", "Pulse activity summary. Current status: " + mergedCount
                + " Pull Requests successfully merged into production branches.");

        return List.of(report);
    }
}
