package com.salaryslip.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class SalaryDTO {
    private Long id;
    private String employeeId;
    private BigDecimal baseSalary;
    private BigDecimal hra;
    private BigDecimal allowances;
    private BigDecimal bonus;
    private BigDecimal deductions;
    private String month;
    private Integer year;
    private BigDecimal netSalary;
}
