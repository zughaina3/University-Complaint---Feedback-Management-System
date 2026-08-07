# Test Plan
## University Complaint and Feedback Management System

### 1. Introduction
This document outlines the testing strategy to ensure the system is reliable, secure, and bug-free.

### 2. Test Strategy

#### 2.1 Unit Testing
-   **Scope**: Individual functions, API controllers, utility helpers.
-   **Tools**: Jest, Mocha/Chai.
-   **Responsibility**: Developers during implementation.

#### 2.2 Integration Testing
-   **Scope**: API Endpoints, Database Interaction.
-   **Focus**: Ensure APIs return correct status codes (200, 201, 400, 401, 500) and data structure.
-   **Tools**: Postman, Supertest.

#### 2.3 User Interface (UI) Testing
-   **Scope**: Frontend Application.
-   **Focus**: Form validation, Responsive Layout, Navigation flows.
-   **Tools**: React Testing Library, Manual Testing.

---

### 3. Test Cases

#### 3.1 Authentication Module
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| TC01 | Valid Registration | Enter valid email, password -> Submit | User created, Redirect to Login |
| TC02 | Invalid Email | Enter invalid format email -> Submit | Error: "Invalid Email Format" |
| TC03 | Login Success | Enter correct credentials -> Submit | Store Token, Redirect to Dashboard |
| TC04 | Login Failure | Enter wrong password -> Submit | Error: "Invalid Credentials" |

#### 3.2 Complaint Module
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| TC05 | Submit Complaint | Fill details, attach image -> Submit | Success msg, Complaint appears in list |
| TC06 | Empty Fields | Leave description empty -> Submit | Error: "Description is required" |
| TC07 | View Complaint | Click on complaint ID | Show full details, status, feedback |

#### 3.3 Admin Functions
| ID | Test Case | Steps | Expected Result |
|----|-----------|-------|-----------------|
| TC08 | Assign Dept | Select complaint, choose Dept -> Save | Complaint `assigned_to` updates |
| TC09 | Update Status | Change status to "Resolved" -> Save | Status updates, User notified |

---

### 4. Acceptance Criteria
-   All Critical and High priority bugs must be fixed.
-   System validation passed by the client.
-   Deployment to production environment successful.
