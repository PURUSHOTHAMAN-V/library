package com.eaproc.tutorials.librarymanagement.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
public class SchedulerConfig {
    // Configuration for enabling scheduled tasks
    // The @Scheduled annotation in FineService will now work
}