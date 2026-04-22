// ============================================================
// Citizen Dashboard — Home Page
// ============================================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import {
    HiOutlinePlusCircle,
    HiOutlineClipboardList,
    HiOutlineClock,
    HiOutlineCheckCircle,
} from 'react-icons/hi';

export default function CitizenDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
    const [recentIssues, setRecentIssues] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await API.get('/issues/my?limit=5');
            const issues = res.data.issues;
            setRecentIssues(issues);
            setStats({
                total: res.data.pagination.total,
                pending: issues.filter((i) => i.status === 'PENDING').length,
                inProgress: issues.filter((i) => i.status === 'IN_PROGRESS').length,
                resolved: issues.filter((i) => i.status === 'RESOLVED').length,
            });
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const map = {
            PENDING: 'badge-pending',
            IN_PROGRESS: 'badge-in-progress',
            RESOLVED: 'badge-resolved',
        };
        return map[status] || '';
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });

    const categoryEmojis = {
        POTHOLE: '🕳️',
        GARBAGE: '🗑️',
        BROKEN_LIGHT: '💡',
        WATER_LEAK: '💧',
        ROAD_DAMAGE: '🛣️',
        NOISE: '🔊',
        OTHER: '📋',
    };

    if (loading) {
        return (
            <Layout>
                <div className="spinner" />
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
                <p className="page-subtitle">Report city issues and track their resolution</p>
            </div>

            {/* Quick Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary)' }}>
                        <HiOutlineClipboardList />
                    </div>
                    <div className="stat-card-value">{stats.total}</div>
                    <div className="stat-card-label">Total Reports</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--status-pending)' }}>
                        <HiOutlineClock />
                    </div>
                    <div className="stat-card-value">{stats.pending}</div>
                    <div className="stat-card-label">Pending</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--status-in-progress)' }}>
                        <HiOutlineClipboardList />
                    </div>
                    <div className="stat-card-value">{stats.inProgress}</div>
                    <div className="stat-card-label">In Progress</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--status-resolved)' }}>
                        <HiOutlineCheckCircle />
                    </div>
                    <div className="stat-card-value">{stats.resolved}</div>
                    <div className="stat-card-label">Resolved</div>
                </div>
            </div>

            {/* Quick Action */}
            <div style={{ marginBottom: 32 }}>
                <Link to="/report" className="btn btn-primary" style={{ fontSize: '1rem', padding: '16px 32px' }}>
                    <HiOutlinePlusCircle /> Report New Issue
                </Link>
            </div>

            {/* Recent Issues */}
            <div className="table-container">
                <div className="table-header">
                    <h2 className="table-title">Recent Reports</h2>
                    <Link to="/my-issues" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                {recentIssues.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📋</div>
                        <h3 className="empty-state-title">No issues reported yet</h3>
                        <p className="empty-state-desc">Start by reporting a city issue to help improve your neighborhood.</p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Issue</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentIssues.map((issue) => (
                                <tr key={issue.id}>
                                    <td style={{ fontWeight: 600 }}>{issue.title}</td>
                                    <td>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            {categoryEmojis[issue.category]} {issue.category.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(issue.status)}`}>
                                            {issue.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-muted)' }}>{formatDate(issue.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </Layout>
    );
}
