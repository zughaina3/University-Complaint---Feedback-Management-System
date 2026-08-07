import React, { useState, useEffect } from 'react';
import { complaintService } from '../services';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const Dashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
    });

    // Feedback Modal State
    const [showFeedbackForm, setShowFeedbackForm] = useState(false);
    const [selectedComplaintId, setSelectedComplaintId] = useState(null);
    const [feedbackData, setFeedbackData] = useState({ rating: 5, comments: '' });

    const categories = [
        'Academic Affairs',
        'Hostel Management',
        'Library Services',
        'Infrastructure',
        'Student Affairs',
        'Other',
    ];

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const data = await complaintService.getAll();
            setComplaints(data.complaints);
        } catch (error) {
            console.error('Error fetching complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleFeedbackChange = (e) => {
        setFeedbackData({
            ...feedbackData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await complaintService.create(formData);
            setFormData({ title: '', description: '', category: '' });
            setShowForm(false);
            fetchComplaints();
        } catch (error) {
            console.error('Error creating complaint:', error);
        }
    };

    const openFeedbackModal = (complaintId) => {
        setSelectedComplaintId(complaintId);
        setFeedbackData({ rating: 5, comments: '' });
        setShowFeedbackForm(true);
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        try {
            await complaintService.submitFeedback(selectedComplaintId, feedbackData);
            setShowFeedbackForm(false);
            alert('Feedback submitted successfully!');
            fetchComplaints(); // Refresh to potentially update UI if needed
        } catch (error) {
            console.error('Error submitting feedback:', error);
            alert(error.response?.data?.error || 'Failed to submit feedback.');
        }
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            Pending: 'status-pending',
            InProgress: 'status-progress',
            Resolved: 'status-resolved',
            Rejected: 'status-rejected',
        };
        return statusMap[status] || 'status-pending';
    };

    return (
        <>
            <Navbar />
            <div className="dashboard-container">
                <div className="dashboard-header">
                    <h1>My Complaints</h1>
                    <button className="btn-new" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel' : '+ New Complaint'}
                    </button>
                </div>

                {showForm && (
                    <div className="complaint-form">
                        <h3>Submit New Complaint</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    placeholder="Brief summary of your complaint"
                                />
                            </div>

                            <div className="form-group">
                                <label>Category</label>
                                <select name="category" value={formData.category} onChange={handleChange} required>
                                    <option value="">Select category</option>
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    placeholder="Provide detailed information about your complaint"
                                />
                            </div>

                            <button type="submit" className="btn-primary">
                                Submit Complaint
                            </button>
                        </form>
                    </div>
                )}

                {/* Feedback Modal */}
                {showFeedbackForm && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>Rate Resolution</h3>
                            <form onSubmit={handleFeedbackSubmit}>
                                <div className="form-group">
                                    <label>Rating (1-5)</label>
                                    <select name="rating" value={feedbackData.rating} onChange={handleFeedbackChange}>
                                        <option value="5">⭐⭐⭐⭐⭐ (Excellent)</option>
                                        <option value="4">⭐⭐⭐⭐ (Good)</option>
                                        <option value="3">⭐⭐⭐ (Average)</option>
                                        <option value="2">⭐⭐ (Poor)</option>
                                        <option value="1">⭐ (Very Poor)</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Comments</label>
                                    <textarea
                                        name="comments"
                                        value={feedbackData.comments}
                                        onChange={handleFeedbackChange}
                                        rows="3"
                                        placeholder="How was the resolution?"
                                    />
                                </div>
                                <div className="btn-group">
                                    <button type="submit" className="btn-primary">Submit Feedback</button>
                                    <button type="button" className="btn-close" onClick={() => setShowFeedbackForm(false)}>Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="loading">Loading complaints...</div>
                ) : complaints.length === 0 ? (
                    <div className="no-complaints">
                        <p>No complaints submitted yet.</p>
                        <p>Click "New Complaint" to submit your first complaint.</p>
                    </div>
                ) : (
                    <div className="complaints-list">
                        {complaints.map((complaint) => (
                            <div key={complaint.id} className="complaint-card">
                                <div className="complaint-header">
                                    <h3>{complaint.title}</h3>
                                    <span className={`status-badge ${getStatusBadge(complaint.status)}`}>
                                        {complaint.status}
                                    </span>
                                </div>
                                <p className="complaint-category">
                                    <strong>Category:</strong> {complaint.category}
                                </p>
                                <p className="complaint-description">{complaint.description}</p>
                                {complaint.department_name && (
                                    <p className="complaint-dept">
                                        <strong>Assigned to:</strong> {complaint.department_name}
                                    </p>
                                )}

                                {complaint.status === 'Resolved' && (
                                    <div className="complaint-footer">
                                        <button
                                            className="btn-feedback"
                                            onClick={() => openFeedbackModal(complaint.id)}
                                        >
                                            Rate Service ⭐️
                                        </button>
                                    </div>
                                )}

                                <p className="complaint-date">
                                    Submitted: {new Date(complaint.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default Dashboard;
