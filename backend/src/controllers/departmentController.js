import pool from '../config/database.js';

// Get all departments
export const getDepartments = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM departments ORDER BY name');
        res.json({ departments: result.rows });
    } catch (error) {
        console.error('Get departments error:', error);
        res.status(500).json({ error: 'Server error fetching departments' });
    }
};

// Create department (Admin only)
export const createDepartment = async (req, res) => {
    try {
        const { name, head_email } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Department name is required' });
        }

        const result = await pool.query(
            'INSERT INTO departments (name, head_email) VALUES ($1, $2) RETURNING *',
            [name, head_email || null]
        );

        res.status(201).json({
            message: 'Department created successfully',
            department: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') { // Unique violation
            return res.status(409).json({ error: 'Department already exists' });
        }
        console.error('Create department error:', error);
        res.status(500).json({ error: 'Server error creating department' });
    }
};
