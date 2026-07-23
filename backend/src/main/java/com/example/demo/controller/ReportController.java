package com.example.demo.controller;

import com.example.demo.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/team")
    public ResponseEntity<List<Map<String, Object>>> getTeamReports() {
        return ResponseEntity.ok(reportService.getTeamReports());
    }

    @GetMapping("/repository")
    public ResponseEntity<List<Map<String, Object>>> getRepositoryReports() {
        return ResponseEntity.ok(reportService.getRepositoryReports());
    }

    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, Object>>> getActivityReports() {
        return ResponseEntity.ok(reportService.getActivityReports());
    }
}
