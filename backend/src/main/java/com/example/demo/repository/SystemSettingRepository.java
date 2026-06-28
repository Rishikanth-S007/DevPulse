package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.SystemSetting;

public interface SystemSettingRepository extends JpaRepository<SystemSetting,Long>{

    Optional<SystemSetting>findBySettingKey(String settingKey);   
}