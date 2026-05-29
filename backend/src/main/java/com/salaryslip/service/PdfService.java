package com.salaryslip.service;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.*;
import com.lowagie.text.pdf.draw.LineSeparator;
import com.salaryslip.dto.SalaryDTO;
import com.salaryslip.entity.Employee;
import com.salaryslip.exception.ResourceNotFoundException;
import com.salaryslip.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.*;
import java.math.BigDecimal;
import java.nio.file.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Slf4j
@Service
@RequiredArgsConstructor
public class PdfService {

    private final EmployeeRepository employeeRepository;

    @Value("${pdf.storage.path}")
    private String pdfStoragePath;

    public String generateSalarySlipPdf(SalaryDTO salary) throws Exception {
        Employee employee = employeeRepository.findByEmployeeId(salary.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "employeeId", salary.getEmployeeId()));

        // Ensure directory exists
        Path dir = Paths.get(pdfStoragePath);
        if (!Files.exists(dir)) Files.createDirectories(dir);

        String fileName = String.format("salary_slip_%s_%s_%d.pdf",
                employee.getEmployeeId(), salary.getMonth(), salary.getYear());
        String filePath = pdfStoragePath + fileName;

        try (Document document = new Document(PageSize.A4, 40, 40, 60, 60)) {
            PdfWriter writer = PdfWriter.getInstance(document, new FileOutputStream(filePath));

            // Optional: password protect with Name + BirthYear
            if (employee.getBirthYear() != null) {
                String ownerPass = "admin";
                String userPass = employee.getName().replaceAll("\\s+", "").toLowerCase()
                        + employee.getBirthYear();
                writer.setEncryption(
                        userPass.getBytes(),
                        ownerPass.getBytes(),
                        PdfWriter.ALLOW_PRINTING | PdfWriter.ALLOW_COPY,
                        PdfWriter.ENCRYPTION_AES_128
                );
            }

            document.open();
            buildDocument(document, employee, salary);
            document.close();
        }

        log.info("PDF generated: {}", filePath);
        return filePath;
    }

    private void buildDocument(Document doc, Employee emp, SalaryDTO salary) throws Exception {
        // ── Fonts ──────────────────────────────────────────────
        Font titleFont   = new Font(Font.HELVETICA, 22, Font.BOLD, Color.WHITE);
        Font headerFont  = new Font(Font.HELVETICA, 11, Font.BOLD, new Color(30, 30, 60));
        Font normalFont  = new Font(Font.HELVETICA, 10, Font.NORMAL, Color.DARK_GRAY);
        Font boldFont    = new Font(Font.HELVETICA, 10, Font.BOLD, Color.DARK_GRAY);
        Font labelFont   = new Font(Font.HELVETICA, 10, Font.NORMAL, new Color(80, 80, 80));
        Font netFont     = new Font(Font.HELVETICA, 13, Font.BOLD, Color.WHITE);

        // ── Header Banner ──────────────────────────────────────
        PdfPTable headerTable = new PdfPTable(1);
        headerTable.setWidthPercentage(100);

        PdfPCell companyCell = new PdfPCell();
        companyCell.setBackgroundColor(new Color(37, 99, 235));
        companyCell.setBorder(Rectangle.NO_BORDER);
        companyCell.setPadding(20);

        Paragraph companyName = new Paragraph("🏢  TechCorp Solutions Pvt. Ltd.", titleFont);
        companyName.setAlignment(Element.ALIGN_CENTER);
        Paragraph slipTitle = new Paragraph("SALARY SLIP", new Font(Font.HELVETICA, 13, Font.NORMAL, new Color(200, 220, 255)));
        slipTitle.setAlignment(Element.ALIGN_CENTER);
        Paragraph period = new Paragraph(salary.getMonth() + " " + salary.getYear(),
                new Font(Font.HELVETICA, 11, Font.ITALIC, new Color(180, 200, 255)));
        period.setAlignment(Element.ALIGN_CENTER);

        companyCell.addElement(companyName);
        companyCell.addElement(slipTitle);
        companyCell.addElement(period);
        headerTable.addCell(companyCell);
        doc.add(headerTable);

        doc.add(new Paragraph(" "));

        // ── Generated Date ─────────────────────────────────────
        Paragraph dateP = new Paragraph("Generated on: " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy")), labelFont);
        dateP.setAlignment(Element.ALIGN_RIGHT);
        doc.add(dateP);
        doc.add(new Paragraph(" "));

        // ── Employee Details Section ────────────────────────────
        PdfPTable empSection = new PdfPTable(new float[]{1, 2, 1, 2});
        empSection.setWidthPercentage(100);
        empSection.setSpacingBefore(5);

        Color sectionBg = new Color(240, 245, 255);

        addSectionHeader(empSection, "EMPLOYEE DETAILS", headerFont, new Color(37, 99, 235));

        addDetailRow(empSection, "Employee ID", emp.getEmployeeId(), "Name", emp.getName(), boldFont, normalFont, sectionBg);
        addDetailRow(empSection, "Designation", emp.getDesignation(), "Department", emp.getDepartment(), boldFont, normalFont, sectionBg);
        addDetailRow(empSection, "Email", emp.getEmail(), "Phone", emp.getPhone(), boldFont, normalFont, sectionBg);
        addDetailRow(empSection, "Pay Month", salary.getMonth() + " " + salary.getYear(), "Pay Year", String.valueOf(salary.getYear()), boldFont, normalFont, sectionBg);

        doc.add(empSection);
        doc.add(new Paragraph(" "));

        // ── Salary Breakdown ────────────────────────────────────
        PdfPTable salaryTable = new PdfPTable(new float[]{3, 2, 3, 2});
        salaryTable.setWidthPercentage(100);

        addSectionHeader(salaryTable, "SALARY BREAKDOWN", headerFont, new Color(37, 99, 235));

        // Earnings
        addSalaryRow(salaryTable, "EARNINGS", "", boldFont, new Color(220, 235, 255), true);
        addSalaryRow(salaryTable, "Basic Salary", formatCurrency(salary.getBaseSalary()), normalFont, Color.WHITE, false);
        addSalaryRow(salaryTable, "HRA", formatCurrency(salary.getHra()), normalFont, sectionBg, false);
        addSalaryRow(salaryTable, "Allowances", formatCurrency(salary.getAllowances()), normalFont, Color.WHITE, false);
        addSalaryRow(salaryTable, "Bonus", formatCurrency(salary.getBonus()), normalFont, sectionBg, false);

        BigDecimal grossEarnings = sum(salary.getBaseSalary(), salary.getHra(),
                salary.getAllowances(), salary.getBonus());
        addSalaryRow(salaryTable, "Gross Earnings", formatCurrency(grossEarnings), boldFont, new Color(220, 235, 255), false);

        // Deductions
        addSalaryRow(salaryTable, "DEDUCTIONS", "", boldFont, new Color(255, 220, 220), true);
        addSalaryRow(salaryTable, "Total Deductions", formatCurrency(salary.getDeductions()), normalFont, Color.WHITE, false);

        doc.add(salaryTable);
        doc.add(new Paragraph(" "));

        // ── Net Salary ──────────────────────────────────────────
        PdfPTable netTable = new PdfPTable(1);
        netTable.setWidthPercentage(100);

        PdfPCell netCell = new PdfPCell();
        netCell.setBackgroundColor(new Color(37, 99, 235));
        netCell.setPadding(15);
        netCell.setBorder(Rectangle.NO_BORDER);

        BigDecimal net = salary.getNetSalary() != null ? salary.getNetSalary() : BigDecimal.ZERO;
        Paragraph netPara = new Paragraph("NET SALARY:  " + formatCurrency(net), netFont);
        netPara.setAlignment(Element.ALIGN_CENTER);
        netCell.addElement(netPara);
        netTable.addCell(netCell);
        doc.add(netTable);

        doc.add(new Paragraph(" "));
        doc.add(new Paragraph(" "));

        // ── Footer ──────────────────────────────────────────────
        LineSeparator line = new LineSeparator();
        line.setLineColor(new Color(200, 210, 230));
        doc.add(line);

        Paragraph footer = new Paragraph(
                "\nThis is a computer-generated salary slip and does not require a physical signature.\n" +
                "For queries, contact HR at hr@techcorp.com\n\n" +
                "© " + LocalDate.now().getYear() + " TechCorp Solutions Pvt. Ltd. | All Rights Reserved",
                new Font(Font.HELVETICA, 8, Font.ITALIC, Color.GRAY));
        footer.setAlignment(Element.ALIGN_CENTER);
        doc.add(footer);
    }

    private void addSectionHeader(PdfPTable table, String title, Font font, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(title, font));
        cell.setColspan(4);
        cell.setBackgroundColor(bg);
        cell.setPadding(8);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setHorizontalAlignment(Element.ALIGN_LEFT);
        Font wf = new Font(Font.HELVETICA, 11, Font.BOLD, Color.WHITE);
        cell.setPhrase(new Phrase(title, wf));
        table.addCell(cell);
    }

    private void addDetailRow(PdfPTable table, String label1, String val1, String label2, String val2,
                               Font boldFont, Font normalFont, Color bg) {
        addCell(table, label1, boldFont, bg, true);
        addCell(table, val1 != null ? val1 : "-", normalFont, Color.WHITE, false);
        addCell(table, label2, boldFont, bg, true);
        addCell(table, val2 != null ? val2 : "-", normalFont, Color.WHITE, false);
    }

    private void addSalaryRow(PdfPTable table, String label, String value, Font font, Color bg, boolean isHeader) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, font));
        labelCell.setColspan(isHeader ? 2 : 3);
        labelCell.setBackgroundColor(bg);
        labelCell.setPadding(7);
        labelCell.setBorder(Rectangle.BOX);
        labelCell.setBorderColor(new Color(200, 210, 230));
        table.addCell(labelCell);

        PdfPCell valCell = new PdfPCell(new Phrase(value, font));
        valCell.setColspan(isHeader ? 2 : 1);
        valCell.setBackgroundColor(bg);
        valCell.setPadding(7);
        valCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        valCell.setBorder(Rectangle.BOX);
        valCell.setBorderColor(new Color(200, 210, 230));
        table.addCell(valCell);
    }

    private void addCell(PdfPTable table, String text, Font font, Color bg, boolean isLabel) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bg);
        cell.setPadding(7);
        cell.setBorder(Rectangle.BOX);
        cell.setBorderColor(new Color(200, 210, 230));
        if (isLabel) cell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(cell);
    }

    private String formatCurrency(BigDecimal amount) {
        if (amount == null) return "₹ 0.00";
        return String.format("₹ %,.2f", amount);
    }

    private BigDecimal sum(BigDecimal... values) {
        BigDecimal total = BigDecimal.ZERO;
        for (BigDecimal v : values) if (v != null) total = total.add(v);
        return total;
    }
}
