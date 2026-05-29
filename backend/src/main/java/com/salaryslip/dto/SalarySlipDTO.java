package com.salaryslip.dto;

import com.salaryslip.entity.SalarySlip;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SalarySlipDTO {
    private Long id;
    private String employeeId;
    private String employeeName;
    private String employeeEmail;
    private String designation;
    private String department;
    private Long salaryId;
    private String pdfPath;
    private SalarySlip.EmailStatus emailStatus;
    private LocalDateTime generatedDate;
    private SalaryDTO salary;
}
