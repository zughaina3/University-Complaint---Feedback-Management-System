import pool from '../config/database.js';

// Create a new complaint
export const createComplaint = async (req, res) => {
    try {
        const { title, description, category, attachment_url } = req.body;
        const userId = req.user.id;

        if (!title || !description || !category) {
            return res.status(400).json({ error: 'Title, description, and category are required' });
        }

        const result = await pool.query(
            'INSERT INTO complaints (user_id, title, description, category, attachment_url) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [userId, title, description, category, attachment_url || null]
        );

        res.status(201).json({
            message: 'Complaint submitted successfully',
            complaint: result.rows[0]
        });
    } catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({ error: 'Server error creating complaint' });
    }
};

// Get all complaints
export const getComplaints = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let query;
        let params;

        if (userRole === 'Admin') {
            query = `
        SELECT c.*, u.name as user_name, u.email as user_email, d.name as department_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN departments d ON c.dept_id = d.id
        ORDER BY c.created_at DESC
      `;
            params = [];
        } else {
            query = `
        SELECT c.*, d.name as department_name
        FROM complaints c
        LEFT JOIN departments d ON c.dept_id = d.id
        WHERE c.user_id = $1
        ORDER BY c.created_at DESC
      `;
            params = [userId];
        }

        const result = await pool.query(query, params);
        res.json({ complaints: result.rows });
    } catch (error) {
        console.error('Get complaints error:', error);
        res.status(500).json({ error: 'Server error fetching complaints' });
    }
};

// Get single complaint
export const getComplaintById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        const result = await pool.query(
            `SELECT c.*, u.name as user_name, u.email as user_email, d.name as department_name
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       LEFT JOIN departments d ON c.dept_id = d.id
       WHERE c.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        const complaint = result.rows[0];

        if (userRole !== 'Admin' && complaint.user_id !== userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json({ complaint });
    } catch (error) {
        console.error('Get complaint error:', error);
        res.status(500).json({ error: 'Server error fetching complaint' });
    }
};

// Update complaint
export const updateComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, dept_id } = req.body;

        const updates = [];
        const values = [];
        let paramCount = 1;

        if (status) {
            updates.push(`status = $${paramCount++}`);
            values.push(status);
        }

        if (dept_id !== undefined) {
            updates.push(`dept_id = $${paramCount++}`);
            values.push(dept_id);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        values.push(id);
        const query = `UPDATE complaints SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;

        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        res.json({
            message: 'Complaint updated successfully',
            complaint: result.rows[0]
        });
    } catch (error) {
        console.error('Update complaint error:', error);
        res.status(500).json({ error: 'Server error updating complaint' });
    }
};

// Delete complaint
export const deleteComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM complaints WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        res.json({ message: 'Complaint deleted successfully' });
    } catch (error) {
        console.error('Delete complaint error:', error);
        res.status(500).json({ error: 'Server error deleting complaint' });
    }
};

// Get stats
export const getComplaintStats = async (req, res) => {
    try {
        const statsQuery = `
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'Pending') as pending,
        COUNT(*) FILTER (WHERE status = 'InProgress') as in_progress,
        COUNT(*) FILTER (WHERE status = 'Resolved') as resolved,
        COUNT(*) FILTER (WHERE status = 'Rejected') as rejected
      FROM complaints
    `;

        const categoryQuery = `
      SELECT category, COUNT(*) as count
      FROM complaints
      GROUP BY category
      ORDER BY count DESC
    `;

        const [statsResult, categoryResult] = await Promise.all([
            pool.query(statsQuery),
            pool.query(categoryQuery)
        ]);

        res.json({
            statistics: statsResult.rows[0],
            byCategory: categoryResult.rows
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Server error fetching statistics' });
    }
};

// Submit feedback
export const submitFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comments } = req.body;
        const userId = req.user.id;

        const complaintResult = await pool.query('SELECT * FROM complaints WHERE id = $1', [id]);

        if (complaintResult.rows.length === 0) {
            return res.status(404).json({ error: 'Complaint not found' });
        }

        const complaint = complaintResult.rows[0];

        if (complaint.user_id !== userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        if (complaint.status !== 'Resolved') {
            return res.status(400).json({ error: 'Feedback can only be submitted for resolved complaints' });
        }

        const existingFeedback = await pool.query('SELECT * FROM feedback WHERE complaint_id = $1', [id]);
        if (existingFeedback.rows.length > 0) {
            return res.status(409).json({ error: 'Feedback already submitted' });
        }

        const result = await pool.query(
            'INSERT INTO feedback (complaint_id, rating, comments) VALUES ($1, $2, $3) RETURNING *',
            [id, rating, comments]
        );

        res.status(201).json({ message: 'Feedback submitted successfully', feedback: result.rows[0] });
    } catch (error) {
        console.error('Submit feedback error:', error);
        res.status(500).json({ error: 'Server error submitting feedback' });
    }
};

// Get feedback
export const getFeedbackForComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM feedback WHERE complaint_id = $1', [id]);

        if (result.rows.length === 0) {
            return res.json({ feedback: null });
        }

        res.json({ feedback: result.rows[0] });
    } catch (error) {
        console.error('Get feedback error:', error);
        res.status(500).json({ error: 'Server error fetching feedback' });
    }
};
