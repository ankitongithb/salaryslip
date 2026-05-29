package com.salaryslip.controller;

import com.salaryslip.dto.*;
import com.salaryslip.entity.*;
import com.salaryslip.exception.ResourceNotFoundException;
import com.salaryslip.repository.*;
import com.salaryslip.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/salary-slip")
@RequiredArgsConstructor
public class SalarySlipController {

    private final SalarySlipRepository salarySlipRepository;
    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;
    private final PdfService pdfService;
    private final EmailService emailService;
    private final SalaryService salaryService;
    private final EmployeeService employeeService;

    @PostMapping("/generate/{salaryId}")
    public ResponseEntity<?> generateSlip(@PathVariable Long salaryId) {
        try {
            SalaryDTO salaryDTO = salaryService.getSalaryById(salaryId);

            // Delete old slip for same salary if exists
            salarySlipRepository.findAll().stream()
                .filter(s -> s.getSalaryId() != null && s.getSalaryId().equals(salaryId))
                .findFirst()
                .ifPresent(salarySlipRepository::delete);

            String pdfPath = pdfService.generateSalarySlipPdf(salaryDTO);

            SalarySlip slip = SalarySlip.builder()
                    .employeeId(salaryDTO.getEmployeeId())
                    .salaryId(salaryId)
                    .pdfPath(pdfPath)
                    .emailStatus(SalarySlip.EmailStatus.NOT_SENT)
                    .generatedDate(LocalDateTime.now())
                    .build();

            SalarySlip saved = salarySlipRepository.save(slip);
            return ResponseEntity.ok(toDTO(saved, salaryDTO));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "PDF generation failed: " + e.getMessage()));
        }
    }

    @PostMapping("/send-email/{slipId}")
    public ResponseEntity<?> sendEmail(@PathVariable Long slipId) {
        SalarySlip slip = salarySlipRepository.findById(slipId)
                .orElseThrow(() -> new ResourceNotFoundException("SalarySlip", "id", slipId));

        SalaryDTO salary = salaryService.getSalaryById(slip.getSalaryId());

        try {
            emailService.sendSalarySlipEmail(slip.getEmployeeId(), salary, slip.getPdfPath());
            slip.setEmailStatus(SalarySlip.EmailStatus.SENT);
            salarySlipRepository.save(slip);
            return ResponseEntity.ok(Map.of("message", "Email sent successfully"));
        } catch (Exception e) {
            slip.setEmailStatus(SalarySlip.EmailStatus.FAILED);
            salarySlipRepository.save(slip);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/download/{slipId}")
    public ResponseEntity<FileSystemResource> downloadPdf(@PathVariable Long slipId) {
        SalarySlip slip = salarySlipRepository.findById(slipId)
                .orElseThrow(() -> new ResourceNotFoundException("SalarySlip", "id", slipId));

        File pdfFile = new File(slip.getPdfPath());
        if (!pdfFile.exists()) {
            throw new ResourceNotFoundException("PDF file not found on server");
        }

        FileSystemResource resource = new FileSystemResource(pdfFile);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + pdfFile.getName() + "\"")
                .body(resource);
    }

    @GetMapping("/history")
    public ResponseEntity<List<SalarySlipDTO>> getHistory(
            @RequestParam(required = false) String search) {
        List<SalarySlip> slips;
        if (search != null && !search.isBlank()) {
            slips = salarySlipRepository.searchByEmployeeId(search);
        } else {
            slips = salarySlipRepository.findAll();
        }

        List<SalarySlipDTO> dtos = slips.stream().map(slip -> {
            SalaryDTO salary = null;
            if (slip.getSalaryId() != null) {
                try { salary = salaryService.getSalaryById(slip.getSalaryId()); }
                catch (Exception ignored) {}
            }
            return toDTO(slip, salary);
        }).collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalarySlipDTO> getById(@PathVariable Long id) {
        SalarySlip slip = salarySlipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SalarySlip", "id", id));
        SalaryDTO salary = null;
        if (slip.getSalaryId() != null) {
            try { salary = salaryService.getSalaryById(slip.getSalaryId()); }
            catch (Exception ignored) {}
        }
        return ResponseEntity.ok(toDTO(slip, salary));
    }

    private SalarySlipDTO toDTO(SalarySlip slip, SalaryDTO salary) {
        SalarySlipDTO dto = new SalarySlipDTO();
        dto.setId(slip.getId());
        dto.setEmployeeId(slip.getEmployeeId());
        dto.setSalaryId(slip.getSalaryId());
        dto.setPdfPath(slip.getPdfPath());
        dto.setEmailStatus(slip.getEmailStatus());
        dto.setGeneratedDate(slip.getGeneratedDate());
        dto.setSalary(salary);

        employeeRepository.findByEmployeeId(slip.getEmployeeId()).ifPresent(emp -> {
            dto.setEmployeeName(emp.getName());
            dto.setEmployeeEmail(emp.getEmail());
            dto.setDesignation(emp.getDesignation());
            dto.setDepartment(emp.getDepartment());
        });

        return dto;
    }
}
