# Software Requirements Specification (SRS)
## University Complaint and Feedback Management System

### 1. Introduction

#### 1.1 Purpose
The purpose of this document is to define the functional and non-functional requirements for the University Complaint and Feedback Management System. This system aims to streamline the process of submitting, tracking, and resolving complaints and feedback for students, faculty, and staff.

#### 1.2 Scope
The system will provide a web-based interface for:
-   **Students/Staff**: To register, log in, submit complaints, view complaint status, and provide feedback.
-   **Administrators**: To manage users, assign complaints to specific departments, update complaint status, and view analytics.
-   **Department Heads**: To view assigned complaints and resolve them.

#### 1.3 creating documents
-   **Frontend**: React.js
-   **Backend**: Node.js with Express.js
-   **Database**: PostgreSQL
-   **Authentication**: JWT (JSON Web Tokens)

---

### 2. Functional Requirements

#### 2.1 User Roles
1.  **Student/Staff (Complainant)**
2.  **Administrator**
3.  **Department Head** (Optional/Implicit in Admin for smaller scope, but defined for scalability)

#### 2.2 detailed requirements

##### 2.2.1 Authentication & Authorization
-   **Registration**: Users (Students/Staff) must be able to register using their university email.
-   **Login**: Secure login using email and password.
-   **Password Management**: Hashed passwords (e.g., bcrypt).
-   **Role Management**: Distinct access levels for Students, Admins, and Staff.

##### 2.2.2 Complaint Management (Student/Staff)
-   **Submit Complaint**: Form to submit details including Category (Academic, Hostel, Library, Infrastructure, etc.), Description, and optional Attachments (Images).
-   **View History**: Dashboard to see extensive list of past complaints and their current status (Pending, In Progress, Resolved, Rejected).
-   **Track Status**: Real-time updates on complaint progress.

##### 2.2.3 Administration (Admin)
-   **Dashboard**: Overview of total complaints, pending, resolved, and category-wise distribution.
-   **Assign Complaint**: Ability to assign a complaint to a specific department or personnel.
-   **Update Status**: Change status from Pending -> In Progress -> Resolved.
-   **User Management**: View and manage registered users.

##### 2.2.4 Analytics & Reporting
-   **Visual Charts**: Pie charts/Bar graphs showing complaints by category and status.
-   **Resolution Time**: Metrics on average time taken to resolve complaints.

---

### 3. Non-Functional Requirements

#### 3.1 Performance
-   The system should load the dashboard within 2 seconds under normal load.
-   API response time should be under 500ms for standard queries.

#### 3.2 Security
-   Data Encryption: All sensitive data (passwords) must be encrypted.
-   Authentication: JWT based stateless authentication.
-   Input Validation: Sanitize all inputs to prevent SQL Injection and XSS.

#### 3.3 Reliability
-   The system should be available 99.9% of the time during university operating hours.

#### 3.4 Usability
-   Responsive design compatible with Desktop (Chrome, Firefox, Edge) and Mobile browsers.
-   Intuitive UI requiring minimal training for users.

---

### 4. Data Requirements
-   **Users Table**: ID, Name, Email (Unique), Password Hash, Role, Department(optional), CreatedAt.
-   **Complaints Table**: ID, UserID(FK), Title, Description, Category, Status, AssignedTo(FK), CreatedAt, UpdatedAt.
-   **Feedback Table**: ID, ComplaintID(FK), Rating, Comments.

---

### 5. Future Scope
-   Mobile Application for Android/iOS.
-   AI-based automatic categorization of complaints.
-   Multi-language support.
