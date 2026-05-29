package com.salaryslip.service;

import com.salaryslip.dto.SalaryDTO;
import com.salaryslip.entity.Salary;
import com.salaryslip.exception.ResourceNotFoundException;
import com.salaryslip.repository.EmployeeRepository;
import com.salaryslip.repository.SalaryRepository;
import com.opencsv.CSVReader;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SalaryService {

    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;

    public List<SalaryDTO> getAllSalaries() {
        return salaryRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public SalaryDTO getSalaryById(Long id) {
        return toDTO(salaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary", "id", id)));
    }

    public List<SalaryDTO> getSalariesByEmployeeId(String employeeId) {
        return salaryRepository.findByEmployeeId(employeeId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<SalaryDTO> parseAndSaveFile(MultipartFile file) throws Exception {
        String filename = file.getOriginalFilename();
        if (filename == null) throw new IllegalArgumentException("Invalid file");

        List<SalaryDTO> records;
        if (filename.endsWith(".csv")) {
            records = parseCSV(file);
        } else if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
            records = parseExcel(file);
        } else {
            throw new IllegalArgumentException("Unsupported file format. Please upload CSV or Excel (.xlsx/.xls) files.");
        }

        return saveAll(records);
    }

    private List<SalaryDTO> parseCSV(MultipartFile file) throws Exception {
        List<SalaryDTO> list = new ArrayList<>();
        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            String[] headers = reader.readNext(); // skip header
            if (headers == null) throw new IllegalArgumentException("CSV file is empty");

            String[] line;
            int row = 1;
            while ((line = reader.readNext()) != null) {
                row++;
                if (line.length < 8) {
                    log.warn("Skipping row {} - insufficient columns", row);
                    continue;
                }
                try {
                    SalaryDTO dto = new SalaryDTO();
                    dto.setEmployeeId(line[0].trim());
                    dto.setBaseSalary(parseBD(line[1]));
                    dto.setHra(parseBD(line[2]));
                    dto.setAllowances(parseBD(line[3]));
                    dto.setBonus(parseBD(line[4]));
                    dto.setDeductions(parseBD(line[5]));
                    dto.setMonth(line[6].trim());
                    dto.setYear(Integer.parseInt(line[7].trim()));
                    list.add(dto);
                } catch (Exception e) {
                    log.warn("Skipping row {} due to parse error: {}", row, e.getMessage());
                }
            }
        }
        return list;
    }

    private List<SalaryDTO> parseExcel(MultipartFile file) throws Exception {
        List<SalaryDTO> list = new ArrayList<>();
        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            boolean firstRow = true;
            for (Row row : sheet) {
                if (firstRow) { firstRow = false; continue; } // skip header
                if (row == null || isRowEmpty(row)) continue;

                try {
                    SalaryDTO dto = new SalaryDTO();
                    dto.setEmployeeId(getCellString(row.getCell(0)));
                    dto.setBaseSalary(getCellBD(row.getCell(1)));
                    dto.setHra(getCellBD(row.getCell(2)));
                    dto.setAllowances(getCellBD(row.getCell(3)));
                    dto.setBonus(getCellBD(row.getCell(4)));
                    dto.setDeductions(getCellBD(row.getCell(5)));
                    dto.setMonth(getCellString(row.getCell(6)));
                    dto.setYear((int) row.getCell(7).getNumericCellValue());
                    list.add(dto);
                } catch (Exception e) {
                    log.warn("Skipping Excel row {} due to: {}", row.getRowNum(), e.getMessage());
                }
            }
        }
        return list;
    }

    private List<SalaryDTO> saveAll(List<SalaryDTO> dtos) {
        List<SalaryDTO> saved = new ArrayList<>();
        for (SalaryDTO dto : dtos) {
            if (!employeeRepository.existsByEmployeeId(dto.getEmployeeId())) {
                log.warn("Employee not found: {}. Skipping.", dto.getEmployeeId());
                continue;
            }
            if (salaryRepository.existsByEmployeeIdAndMonthAndYear(
                    dto.getEmployeeId(), dto.getMonth(), dto.getYear())) {
                log.warn("Duplicate salary record for {} - {}/{}. Skipping.",
                        dto.getEmployeeId(), dto.getMonth(), dto.getYear());
                continue;
            }
            BigDecimal net = calculateNet(dto);
            dto.setNetSalary(net);
            Salary salary = toEntity(dto);
            salary.setNetSalary(net);
            saved.add(toDTO(salaryRepository.save(salary)));
        }
        return saved;
    }

    public BigDecimal calculateNet(SalaryDTO dto) {
        BigDecimal gross = BigDecimal.ZERO;
        if (dto.getBaseSalary() != null) gross = gross.add(dto.getBaseSalary());
        if (dto.getHra() != null) gross = gross.add(dto.getHra());
        if (dto.getAllowances() != null) gross = gross.add(dto.getAllowances());
        if (dto.getBonus() != null) gross = gross.add(dto.getBonus());
        if (dto.getDeductions() != null) gross = gross.subtract(dto.getDeductions());
        return gross;
    }

    public long countTotal() {
        return salaryRepository.count();
    }

    private BigDecimal parseBD(String val) {
        if (val == null || val.trim().isEmpty()) return BigDecimal.ZERO;
        return new BigDecimal(val.trim());
    }

    private String getCellString(Cell cell) {
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> String.valueOf((long) cell.getNumericCellValue());
            default -> "";
        };
    }

    private BigDecimal getCellBD(Cell cell) {
        if (cell == null) return BigDecimal.ZERO;
        return switch (cell.getCellType()) {
            case NUMERIC -> BigDecimal.valueOf(cell.getNumericCellValue());
            case STRING -> parseBD(cell.getStringCellValue());
            default -> BigDecimal.ZERO;
        };
    }

    private boolean isRowEmpty(Row row) {
        for (Cell cell : row) {
            if (cell != null && cell.getCellType() != CellType.BLANK) return false;
        }
        return true;
    }

    public SalaryDTO toDTO(Salary s) {
        SalaryDTO dto = new SalaryDTO();
        dto.setId(s.getId());
        dto.setEmployeeId(s.getEmployeeId());
        dto.setBaseSalary(s.getBaseSalary());
        dto.setHra(s.getHra());
        dto.setAllowances(s.getAllowances());
        dto.setBonus(s.getBonus());
        dto.setDeductions(s.getDeductions());
        dto.setMonth(s.getMonth());
        dto.setYear(s.getYear());
        dto.setNetSalary(s.getNetSalary());
        return dto;
    }

    private Salary toEntity(SalaryDTO dto) {
        return Salary.builder()
                .employeeId(dto.getEmployeeId())
                .baseSalary(dto.getBaseSalary())
                .hra(dto.getHra())
                .allowances(dto.getAllowances())
                .bonus(dto.getBonus())
                .deductions(dto.getDeductions())
                .month(dto.getMonth())
                .year(dto.getYear())
                .netSalary(dto.getNetSalary())
                .build();
    }
}
