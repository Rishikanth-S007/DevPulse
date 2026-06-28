package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.AnalyticsReport;

public interface AnalyticsReportRepository extends JpaRepository<AnalyticsReport,Long>{
    List<AnalyticsReport>findByReportType(String reportType);
}