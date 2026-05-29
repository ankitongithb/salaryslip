package com.salaryslip.service;

import com.salaryslip.dto.EmployeeDTO;
import com.salaryslip.entity.Employee;
import com.salaryslip.exception.ResourceNotFoundException;
import com.salaryslip.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public List<EmployeeDTO> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public EmployeeDTO getEmployeeById(Long id) {
        return toDTO(employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id)));
    }

    public EmployeeDTO getEmployeeByEmployeeId(String employeeId) {
        return toDTO(employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "employeeId", employeeId)));
    }

    public EmployeeDTO addEmployee(EmployeeDTO dto) {
        if (employeeRepository.existsByEmployeeId(dto.getEmployeeId())) {
            throw new IllegalArgumentException("Employee ID already exists: " + dto.getEmployeeId());
        }
        if (employeeRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Email already exists: " + dto.getEmail());
        }
        Employee employee = toEntity(dto);
        return toDTO(employeeRepository.save(employee));
    }

    public EmployeeDTO updateEmployee(Long id, EmployeeDTO dto) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));

        // Check if email is taken by another employee
        employeeRepository.findAll().stream()
                .filter(e -> e.getEmail().equals(dto.getEmail()) && !e.getId().equals(id))
                .findFirst()
                .ifPresent(e -> { throw new IllegalArgumentException("Email already in use"); });

        existing.setName(dto.getName());
        existing.setEmail(dto.getEmail());
        existing.setDesignation(dto.getDesignation());
        existing.setDepartment(dto.getDepartment());
        existing.setPhone(dto.getPhone());
        existing.setBirthYear(dto.getBirthYear());

        return toDTO(employeeRepository.save(existing));
    }

    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee", "id", id);
        }
        employeeRepository.deleteById(id);
    }

    public List<EmployeeDTO> searchEmployees(String query) {
        return employeeRepository.search(query).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public long countEmployees() {
        return employeeRepository.count();
    }

    public EmployeeDTO toDTO(Employee e) {
        EmployeeDTO dto = new EmployeeDTO();
        dto.setId(e.getId());
        dto.setEmployeeId(e.getEmployeeId());
        dto.setName(e.getName());
        dto.setEmail(e.getEmail());
        dto.setDesignation(e.getDesignation());
        dto.setDepartment(e.getDepartment());
        dto.setPhone(e.getPhone());
        dto.setBirthYear(e.getBirthYear());
        return dto;
    }

    public Employee toEntity(EmployeeDTO dto) {
        return Employee.builder()
                .employeeId(dto.getEmployeeId())
                .name(dto.getName())
                .email(dto.getEmail())
                .designation(dto.getDesignation())
                .department(dto.getDepartment())
                .phone(dto.getPhone())
                .birthYear(dto.getBirthYear())
                .build();
    }
}
