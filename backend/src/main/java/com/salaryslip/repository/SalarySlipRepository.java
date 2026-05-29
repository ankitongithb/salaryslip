package com.salaryslip.repository;

import com.salaryslip.entity.SalarySlip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SalarySlipRepository extends JpaRepository<SalarySlip, Long> {
    List<SalarySlip> findByEmployeeId(String employeeId);
    List<SalarySlip> findByEmailStatus(SalarySlip.EmailStatus status);
    long countByEmailStatus(SalarySlip.EmailStatus status);

    @Query("SELECT s FROM SalarySlip s WHERE " +
           "LOWER(s.employeeId) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<SalarySlip> searchByEmployeeId(@Param("q") String query);
}
