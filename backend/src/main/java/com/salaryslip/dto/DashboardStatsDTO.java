package com.salaryslip.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DashboardStatsDTO {
    private long totalEmployees;
    private long totalSalarySlips;
    private long emailsSent;
    private long pendingEmails;
}
