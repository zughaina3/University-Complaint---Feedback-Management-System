import express from 'express';
import { getDepartments, createDepartment } from '../controllers/departmentController.js';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// All authenticated users can view departments
router.get('/', authenticateToken, getDepartments);

// Only admins can create departments
router.post('/', authenticateToken, authorizeRole('Admin'), createDepartment);

export default router;
