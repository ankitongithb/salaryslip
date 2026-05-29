package com.salaryslip.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "salary_slip")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalarySlip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    @Column(name = "salary_id")
    private Long salaryId;

    @Column(name = "pdf_path")
    private String pdfPath;

    @Column(name = "email_status")
    @Enumerated(EnumType.STRING)
    private EmailStatus emailStatus;

    @Column(name = "generated_date")
    private LocalDateTime generatedDate;

    public enum EmailStatus {
        PENDING, SENT, FAILED, NOT_SENT
    }
}
