# Employee Salary Slip Automation System

A production-grade full-stack web application designed for administrators to seamlessly manage employee salary slips. This system allows you to upload salary data (CSV/Excel), automatically calculate net salaries, generate professional password-protected PDFs, and email them to employees with just a few clicks.

## Features

- **Admin Dashboard**: Overview of system statistics (employees, slips generated, emails sent).
- **JWT Authentication**: Secure login system. Default admin seeded on startup.
- **Employee Management**: Full CRUD operations with responsive table and search.
- **Salary Upload**: Drag-and-drop CSV/Excel upload with data validation and preview.
- **PDF Generation**: Generates high-quality PDF salary slips using OpenPDF. Optionally protected with the employee's name + birth year.
- **Automated Emails**: Integrated with JavaMailSender to send professional HTML emails with PDF attachments.
- **Modern UI**: Built with React, Tailwind CSS, Lucide Icons, and Glassmorphism design principles.

---

## Tech Stack

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

### Backend
- **Language**: Java 17
- **Framework**: Spring Boot 3.x
- **Security**: Spring Security + JWT
- **Database Access**: Spring Data JPA
- **File Parsing**: Apache POI (Excel), OpenCSV
- **PDF Generation**: OpenPDF
- **Email**: JavaMailSender (Gmail SMTP)

### Database
- MySQL

---

## Setup Instructions

### 1. Database Setup
1. Ensure MySQL is running on port 3306.
2. Create a database named `salary_db` or run the provided `schema.sql`:
   ```bash
   mysql -u root -p < schema.sql
   ```
*(By default, Spring Boot's `ddl-auto=update` will create the tables automatically if the database exists.)*

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Update `src/main/resources/application.properties` with your MySQL credentials:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=root
   ```
3. *(Optional)* Configure Email Settings in `application.properties`:
   ```properties
   spring.mail.username=your-email@gmail.com
   spring.mail.password=your-app-password
   app.mail.enabled=true
   ```
4. Run the application:
   ```bash
   mvn spring-boot:run
   ```
   *The server will start on `http://localhost:8080`.*

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The app will be available at `http://localhost:5173`. API requests are automatically proxied to port 8080 via `vite.config.js`.*

---

## Default Credentials

A default admin user is automatically seeded into the database when the backend starts for the first time.

- **Username**: `admin`
- **Password**: `admin123`

---

## API Endpoints Overview

| Area | Method | Endpoint | Description |
|------|--------|----------|-------------|
| **Auth** | POST | `/api/auth/login` | Admin login to get JWT token |
| **Dashboard** | GET | `/api/dashboard/stats` | Get total counts for dashboard cards |
| **Employees** | GET | `/api/employees` | Get all employees |
| | POST | `/api/employees` | Add a new employee |
| | PUT | `/api/employees/{id}` | Update employee |
| | DELETE | `/api/employees/{id}` | Delete employee |
| **Salary** | POST | `/api/salary/upload` | Upload CSV/Excel file (multipart/form-data) |
| | GET | `/api/salary/by-employee/{id}`| Get salary history for specific employee |
| **Slips** | POST | `/api/salary-slip/generate/{id}`| Generate PDF for a salary record |
| | POST | `/api/salary-slip/send-email/{id}`| Send email with PDF attachment |
| | GET | `/api/salary-slip/download/{id}`| Download generated PDF |
| | GET | `/api/salary-slip/history` | View history of generated slips and email status |

---

## Deployment Steps

### Frontend (Vercel)
1. Push your code to a GitHub repository.
2. Import the `frontend` folder to Vercel.
3. Configure the Build Command: `npm run build` and Output Directory: `dist`.
4. Add the backend URL to Vercel Environment Variables if proxying isn't used in production.

### Backend (Render)
1. Create a Web Service on Render linked to your repository.
2. Select Java environment.
3. Build Command: `mvn clean install -DskipTests`
4. Start Command: `java -jar target/salary-slip-backend-1.0.0.jar`
5. Add all sensitive environment variables (JWT secret, DB credentials, SMTP details).

### Database (MySQL)
- Use a managed database provider like Aiven, Render PostgreSQL (if switching DBs), or AWS RDS, and update your backend properties accordingly.
