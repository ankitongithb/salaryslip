package com.salaryslip.repository;

import com.salaryslip.entity.Salary;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SalaryRepository extends JpaRepository<Salary, Long> {
    List<Salary> findByEmployeeId(String employeeId);
    List<Salary> findByMonthAndYear(String month, Integer year);
    boolean existsByEmployeeIdAndMonthAndYear(String employeeId, String month, Integer year);
}
