import express from 'express';
import {
    createComplaint,
    getComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint,
    getComplaintStats,
    submitFeedback,
    getFeedbackForComplaint
} from '../controllers/complaintController.js';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// All complaint routes require authentication
router.use(authenticateToken);

// Routes accessible by all authenticated users
router.post('/', createComplaint);
router.get('/', getComplaints);
router.get('/:id', getComplaintById);
router.post('/:id/feedback', submitFeedback);
router.get('/:id/feedback', getFeedbackForComplaint);

// Admin-only routes
router.put('/:id', authorizeRole('Admin'), updateComplaint);
router.delete('/:id', authorizeRole('Admin'), deleteComplaint);
router.get('/stats/summary', authorizeRole('Admin'), getComplaintStats);

export default router;
