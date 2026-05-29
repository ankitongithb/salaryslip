package com.salaryslip.service;

import com.salaryslip.dto.SalaryDTO;
import com.salaryslip.entity.Employee;
import com.salaryslip.exception.ResourceNotFoundException;
import com.salaryslip.repository.EmployeeRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.File;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final EmployeeRepository employeeRepository;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    public void sendSalarySlipEmail(String employeeId, SalaryDTO salary, String pdfPath) {
        if (!mailEnabled) {
            log.warn("Email is disabled. Set app.mail.enabled=true and configure SMTP credentials to enable.");
            throw new IllegalStateException(
                "Email sending is disabled. Please configure SMTP credentials in application.properties " +
                "and set app.mail.enabled=true"
            );
        }

        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "employeeId", employeeId));

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(employee.getEmail());
            helper.setSubject("Your Salary Slip for " + salary.getMonth() + " " + salary.getYear()
                    + " - TechCorp Solutions");

            String htmlBody = buildEmailHtml(employee, salary);
            helper.setText(htmlBody, true);

            // Attach PDF
            File pdfFile = new File(pdfPath);
            if (pdfFile.exists()) {
                helper.addAttachment(pdfFile.getName(), pdfFile);
            }

            mailSender.send(message);
            log.info("Salary slip email sent to: {}", employee.getEmail());

        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", employee.getEmail(), e.getMessage());
            throw new RuntimeException("Failed to send email: " + e.getMessage(), e);
        }
    }

    private String buildEmailHtml(Employee emp, SalaryDTO salary) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; background: #f4f7ff; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 30px auto; background: #fff;
                             border-radius: 12px; overflow: hidden;
                             box-shadow: 0 4px 24px rgba(37,99,235,0.12); }
                .header { background: linear-gradient(135deg, #2563eb, #1e40af);
                          color: white; padding: 32px; text-align: center; }
                .header h1 { margin: 0; font-size: 24px; }
                .header p  { margin: 8px 0 0; opacity: 0.85; }
                .body { padding: 32px; }
                .greeting { font-size: 16px; color: #1e293b; margin-bottom: 16px; }
                .info-box { background: #f0f5ff; border-left: 4px solid #2563eb;
                            border-radius: 6px; padding: 16px; margin: 20px 0; }
                .info-box p { margin: 6px 0; color: #374151; font-size: 14px; }
                .highlight { color: #2563eb; font-weight: bold; }
                .net-box { background: linear-gradient(135deg, #2563eb, #1e40af);
                           color: white; border-radius: 10px; padding: 20px;
                           text-align: center; margin: 24px 0; }
                .net-box .label { font-size: 12px; opacity: 0.85; }
                .net-box .amount { font-size: 28px; font-weight: bold; margin-top: 4px; }
                .footer { background: #f8fafc; padding: 20px 32px;
                          border-top: 1px solid #e2e8f0; text-align: center;
                          font-size: 12px; color: #94a3b8; }
                .btn { display: inline-block; background: #2563eb; color: white;
                       padding: 12px 28px; border-radius: 8px; text-decoration: none;
                       font-weight: bold; margin-top: 16px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>🏢 TechCorp Solutions Pvt. Ltd.</h1>
                  <p>Salary Slip — %s %d</p>
                </div>
                <div class="body">
                  <p class="greeting">Dear <strong>%s</strong>,</p>
                  <p style="color:#475569;">Please find attached your salary slip for <strong>%s %d</strong>.
                     The details are summarized below:</p>

                  <div class="info-box">
                    <p>🪪 <strong>Employee ID:</strong> <span class="highlight">%s</span></p>
                    <p>💼 <strong>Designation:</strong> %s</p>
                    <p>🏛️ <strong>Department:</strong> %s</p>
                    <p>📅 <strong>Pay Period:</strong> %s %d</p>
                  </div>

                  <div class="net-box">
                    <div class="label">NET SALARY CREDITED</div>
                    <div class="amount">₹ %,.2f</div>
                  </div>

                  <p style="color:#475569;font-size:14px;">
                    Your salary has been processed and will be credited to your registered bank account.
                    If you have any queries regarding your salary, please contact the HR department.
                  </p>

                  <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
                    📎 Your salary slip PDF is attached to this email.
                  </p>
                </div>
                <div class="footer">
                  <p>This is an automated email. Please do not reply.</p>
                  <p>© %d TechCorp Solutions Pvt. Ltd. | hr@techcorp.com</p>
                </div>
              </div>
            </body>
            </html>
            """.formatted(
                salary.getMonth(), salary.getYear(),
                emp.getName(),
                salary.getMonth(), salary.getYear(),
                emp.getEmployeeId(),
                emp.getDesignation() != null ? emp.getDesignation() : "-",
                emp.getDepartment() != null ? emp.getDepartment() : "-",
                salary.getMonth(), salary.getYear(),
                salary.getNetSalary() != null ? salary.getNetSalary() : java.math.BigDecimal.ZERO,
                java.time.LocalDate.now().getYear()
        );
    }
}
