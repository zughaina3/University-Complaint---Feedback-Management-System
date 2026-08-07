import React, { useState, useEffect } from 'react';
import { complaintService, departmentService } from '../services';
import Navbar from '../components/Navbar';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [currentFeedback, setCurrentFeedback] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [complaintsData, statsData, deptData] = await Promise.all([
                complaintService.getAll(),
                complaintService.getStats(),
                departmentService.getAll(),
            ]);

            setComplaints(complaintsData.complaints);
            setStats(statsData.statistics);
            setDepartments(deptData.departments);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (complaintId, newStatus) => {
        try {
            await complaintService.update(complaintId, { status: newStatus });
            fetchData();
            setSelectedComplaint(null);
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleDepartmentAssign = async (complaintId, deptId) => {
        try {
            await complaintService.update(complaintId, { dept_id: parseInt(deptId) });
            fetchData();
            setSelectedComplaint(null);
        } catch (error) {
            console.error('Error assigning department:', error);
        }
    };

    const handleViewFeedback = async (complaint) => {
        try {
            const data = await complaintService.getFeedback(complaint.id);
            setCurrentFeedback(data.feedback);
            setShowFeedbackModal(true);
        } catch (error) {
            console.error('Error fetching feedback:', error);
            alert('Could not fetch feedback');
        }
    };

    if (loading) return <div className="loading">Loading Admin Portal...</div>;

    return (
        <>
            <Navbar />
            <div className="admin-container">
                <h1>Admin Command Center</h1>

                {/* Statistics Cards */}
                <div className="stats-grid">
                    <div className="stat-card stat-total">
                        <h3>Total Complaints</h3>
                        <p className="stat-number">{stats?.total || 0}</p>
                    </div>
                    <div className="stat-card stat-pending">
                        <h3>Pending</h3>
                        <p className="stat-number">{stats?.pending || 0}</p>
                    </div>
                    <div className="stat-card stat-progress">
                        <h3>In Progress</h3>
                        <p className="stat-number">{stats?.in_progress || 0}</p>
                    </div>
                    <div className="stat-card stat-resolved">
                        <h3>Resolved</h3>
                        <p className="stat-number">{stats?.resolved || 0}</p>
                    </div>
                </div>

                {/* Complaints Table */}
                <div className="complaints-section">
                    <h2>All Complaints</h2>
                    <div className="table-container">
                        <table className="complaints-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Student</th>
                                    <th>Title</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Department</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map((complaint) => (
                                    <tr key={complaint.id}>
                                        <td>#{complaint.id}</td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{complaint.user_name}</div>
                                            <div style={{ fontSize: '11px', color: '#888' }}>{complaint.user_email}</div>
                                        </td>
                                        <td>{complaint.title}</td>
                                        <td>
                                            <span style={{ background: '#f0f0f0', padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                                {complaint.category}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge status-${complaint.status.toLowerCase()}`}>
                                                {complaint.status}
                                            </span>
                                        </td>
                                        <td>{complaint.department_name || '—'}</td>
                                        <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="btn-manage"
                                                    onClick={() => setSelectedComplaint(complaint)}
                                                >
                                                    ⚙️ Manage
                                                </button>
                                                {complaint.status === 'Resolved' && (
                                                    <button
                                                        className="btn-manage view-feedback"
                                                        onClick={() => handleViewFeedback(complaint)}
                                                    >
                                                        ⭐️ Feedback
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Management Modal */}
                {selectedComplaint && (
                    <div className="modal-overlay" onClick={() => setSelectedComplaint(null)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <h2>Manage Complaint #{selectedComplaint.id}</h2>

                            <div className="modal-section">
                                <h3>{selectedComplaint.title}</h3>
                                <p><strong>Student:</strong> {selectedComplaint.user_name}</p>
                                <p><strong>Description:</strong> {selectedComplaint.description}</p>
                            </div>

                            <div className="modal-section">
                                <h4 style={{ marginBottom: '10px', color: '#666' }}>Update Status</h4>
                                <div className="modal-btn-group">
                                    <button onClick={() => handleStatusUpdate(selectedComplaint.id, 'Pending')}>
                                        🕒 Pending
                                    </button>
                                    <button onClick={() => handleStatusUpdate(selectedComplaint.id, 'InProgress')}>
                                        🔄 In Progress
                                    </button>
                                    <button onClick={() => handleStatusUpdate(selectedComplaint.id, 'Resolved')}>
                                        ✅ Resolved
                                    </button>
                                    <button onClick={() => handleStatusUpdate(selectedComplaint.id, 'Rejected')}>
                                        ❌ Rejected
                                    </button>
                                </div>
                            </div>

                            <div className="modal-section">
                                <h4 style={{ marginBottom: '10px', color: '#666' }}>Assign Department</h4>
                                <select
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    value={selectedComplaint.dept_id || ''}
                                    onChange={(e) => handleDepartmentAssign(selectedComplaint.id, e.target.value)}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map((dept) => (
                                        <option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button className="btn-close" onClick={() => setSelectedComplaint(null)}>
                                Close Panel
                            </button>
                        </div>
                    </div>
                )}

                {/* View Feedback Modal */}
                {showFeedbackModal && (
                    <div className="modal-overlay" onClick={() => setShowFeedbackModal(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <h2>User Feedback</h2>
                            {currentFeedback ? (
                                <div style={{ textAlign: 'center', padding: '20px' }}>
                                    <div className="rating-stars">
                                        {'★'.repeat(currentFeedback.rating)}
                                        <span style={{ color: '#ddd' }}>{'★'.repeat(5 - currentFeedback.rating)}</span>
                                    </div>
                                    <p style={{ fontSize: '18px', fontWeight: 500, color: '#333', marginBottom: '8px' }}>
                                        "{currentFeedback.comments || 'No written comments.'}"
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#999' }}>
                                        Submitted on: {new Date(currentFeedback.created_at).toLocaleString()}
                                    </p>
                                </div>
                            ) : (
                                <div className="modal-section" style={{ textAlign: 'center' }}>
                                    <p>No feedback has been submitted for this complaint yet.</p>
                                </div>
                            )}
                            <button className="btn-close" onClick={() => setShowFeedbackModal(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default AdminDashboard;
