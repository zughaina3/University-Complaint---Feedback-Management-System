# System Architecture & Design Document
## University Complaint and Feedback Management System

### 1. High-Level Architecture

The system follows a typical **3-Tier Architecture**:
1.  **Presentation Layer (Client)**: React.js SPA (Single Page Application) handling user interface and interaction.
2.  **Application Layer (Server)**: Node.js/Express.js REST API handling business logic, authentication, and request processing.
3.  **Data Layer (Database)**: PostgreSQL relational database storing users, complaints, and feedback data.

```mermaid
graph TD
    User[User (Student/Staff/Admin)] -->|HTTPS| Frontend[React Frontend (Vercel)]
    Frontend -->|REST API| Backend[Node.js Backend (Heroku)]
    Backend -->|SQL| Database[(PostgreSQL)]
```

---

### 2. Database Design (ERD)

#### 2.1 Entities & Relationships
-   **Users** 1 -- N **Complaints** (One user can submit multiple complaints)
-   **Departments** 1 -- N **Complaints** (One department handles multiple complaints)
-   **Complaints** 1 -- 1 **Feedback** (One complaint has one feedback entry)

```mermaid
erDiagram
    USERS ||--o{ COMPLAINTS : submits
    DEPARTMENTS ||--o{ COMPLAINTS : handles
    COMPLAINTS ||--o| FEEDBACK : receives

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        enum role "Student, Staff, Admin"
        string department
        timestamp created_at
    }

    DEPARTMENTS {
        int id PK
        string name
        string head_email
    }

    COMPLAINTS {
        int id PK
        int user_id FK
        int dept_id FK "Nullable (if not assigned yet)"
        string title
        text description
        string category
        enum status "Pending, InProgress, Resolved, Rejected"
        string attachment_url
        timestamp created_at
        timestamp updated_at
    }

    FEEDBACK {
        int id PK
        int complaint_id FK
        int rating
        text comments
        timestamp created_at
    }
```

---

### 3. API Design

#### 3.1 Authentication
-   `POST /api/auth/register` - Register a new user
-   `POST /api/auth/login` - Login and receive JWT
-   `GET /api/auth/me` - Get current user profile

#### 3.2 Complaints
-   `POST /api/complaints` - Create a new complaint
-   `GET /api/complaints` - Get all complaints (User sees own, Admin sees all)
-   `GET /api/complaints/:id` - Get specific complaint details
-   `PUT /api/complaints/:id` - Update complaint (Admin updates status/assigns)
-   `DELETE /api/complaints/:id` - Delete complaint (Admin only)

#### 3.3 Departments
-   `GET /api/departments` - List all departments
-   `POST /api/departments` - Add new department (Admin only)

#### 3.4 Stats (Admin)
-   `GET /api/stats/summary` - Get counts of pending, resolved, total complaints

---

### 4. Security Architecture
-   **JWT Strategy**: Access tokens created upon login, sent in `Authorization: Bearer <token>` header.
-   **Middleware**:
    -   `authMiddleware`: Verifies token.
    -   `roleMiddleware(role)`: Verifies if user has required role (Admin, etc.).
-   **CORS**: Configured to allow requests only from the frontend domain.
-   **Environment Variables**: Database URL, JWT Secret, and implementation keys stored in `.env`.

### 5. Deployment Strategy
-   **Frontend**: CI/CD pipeline connected to GitHub -> Vercel.
-   **Backend**: CI/CD pipeline connected to GitHub -> Heroku.
-   **Database**: Managed PostgreSQL on Heroku or Supabase.
