package com.salaryslip.controller;

import com.salaryslip.dto.SalaryDTO;
import com.salaryslip.service.SalaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/salary")
@RequiredArgsConstructor
public class SalaryController {

    private final SalaryService salaryService;

    @GetMapping
    public ResponseEntity<List<SalaryDTO>> getAll() {
        return ResponseEntity.ok(salaryService.getAllSalaries());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalaryDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(salaryService.getSalaryById(id));
    }

    @GetMapping("/by-employee/{employeeId}")
    public ResponseEntity<List<SalaryDTO>> getByEmployee(@PathVariable String employeeId) {
        return ResponseEntity.ok(salaryService.getSalariesByEmployeeId(employeeId));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please select a file to upload"));
        }
        try {
            List<SalaryDTO> records = salaryService.parseAndSaveFile(file);
            return ResponseEntity.ok(Map.of(
                "message", "File processed successfully",
                "recordsSaved", records.size(),
                "data", records
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
