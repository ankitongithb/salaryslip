package com.salaryslip.controller;

import com.salaryslip.dto.DashboardStatsDTO;
import com.salaryslip.entity.SalarySlip;
import com.salaryslip.repository.*;
import com.salaryslip.service.EmployeeService;
import com.salaryslip.service.SalaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final EmployeeService employeeService;
    private final SalaryService salaryService;
    private final SalarySlipRepository salarySlipRepository;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getStats() {
        long totalEmployees   = employeeService.countEmployees();
        long totalSlips       = salarySlipRepository.count();
        long emailsSent       = salarySlipRepository.countByEmailStatus(SalarySlip.EmailStatus.SENT);
        long pendingEmails    = salarySlipRepository.countByEmailStatus(SalarySlip.EmailStatus.NOT_SENT)
                              + salarySlipRepository.countByEmailStatus(SalarySlip.EmailStatus.FAILED);

        return ResponseEntity.ok(new DashboardStatsDTO(totalEmployees, totalSlips, emailsSent, pendingEmails));
    }
}
