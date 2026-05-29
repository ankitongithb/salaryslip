-- Create database
CREATE DATABASE IF NOT EXISTS salary_db;
USE salary_db;

-- Admin table
CREATE TABLE IF NOT EXISTS admin (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

-- Employee table
CREATE TABLE IF NOT EXISTS employee (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    designation VARCHAR(255),
    department VARCHAR(255),
    phone VARCHAR(255),
    birth_year INT
);

-- Salary table
CREATE TABLE IF NOT EXISTS salary (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(255) NOT NULL,
    base_salary DECIMAL(12, 2) NOT NULL,
    hra DECIMAL(12, 2),
    allowances DECIMAL(12, 2),
    bonus DECIMAL(12, 2),
    deductions DECIMAL(12, 2),
    month VARCHAR(255) NOT NULL,
    year INT NOT NULL,
    net_salary DECIMAL(12, 2)
);

-- SalarySlip table
CREATE TABLE IF NOT EXISTS salary_slip (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(255) NOT NULL,
    salary_id BIGINT,
    pdf_path VARCHAR(255),
    email_status VARCHAR(50),
    generated_date DATETIME
);
