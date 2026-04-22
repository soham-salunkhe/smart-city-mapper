// ============================================================
// Admin Overview Dashboard
// ============================================================

import { useState, useEffect } from 'react';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import {
    HiOutlineClipboardList,
    HiOutlineExclamationCircle,
    HiOutlineCheckCircle,
    HiOutlineTrendingUp,
    HiOutlineClock,
    HiOutlineCalendar,
} from 'react-icons/hi';

export default function AdminDashboard() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await API.get('/admin/analytics');
            setAnalytics(res.data);
        } catch (err) {
            console.error('Failed to fetch analytics:', err);
        } finally {
            setLoading(false);
        }
    };

    const statusColors = {
        PENDING: 'var(--status-pending)',
        IN_PROGRESS: 'var(--status-in-progress)',
        RESOLVED: 'var(--status-resolved)',
    };

    const categoryColors = {
        POTHOLE: 'var(--cat-pothole)',
        GARBAGE: 'var(--cat-garbage)',
        BROKEN_LIGHT: 'var(--cat-broken-light)',
        WATER_LEAK: 'var(--cat-water-leak)',
        ROAD_DAMAGE: 'var(--cat-road-damage)',
        NOISE: 'var(--cat-noise)',
        OTHER: 'var(--cat-other)',
    };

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
        return <Layout><div className="spinner" /></Layout>;
    }

    const maxCount = Math.max(
        ...(analytics?.byCategory?.map((c) => c.count) || [1])
    );

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Admin Dashboard 📊</h1>
                <p className="page-subtitle">City infrastructure issues overview</p>
            </div>

            {/* Overview Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary)' }}>
                        <HiOutlineClipboardList />
                    </div>
                    <div className="stat-card-value">{analytics?.overview?.totalIssues || 0}</div>
                    <div className="stat-card-label">Total Issues</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--status-pending)' }}>
                        <HiOutlineClock />
                    </div>
                    <div className="stat-card-value">{analytics?.overview?.todayCount || 0}</div>
                    <div className="stat-card-label">Today</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--accent-blue)' }}>
                        <HiOutlineCalendar />
                    </div>
                    <div className="stat-card-value">{analytics?.overview?.thisWeekCount || 0}</div>
                    <div className="stat-card-label">This Week</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent-green)' }}>
                        <HiOutlineTrendingUp />
                    </div>
                    <div className="stat-card-value">{analytics?.overview?.resolutionRate || '0%'}</div>
                    <div className="stat-card-label">Resolution Rate</div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
                {/* By Status */}
                <div className="chart-card">
                    <h3 className="chart-title">Issues by Status</h3>
                    <div className="bar-chart">
                        {analytics?.byStatus?.map((item) => (
                            <div key={item.status} className="bar-item">
                                <span className="bar-label">{item.status.replace('_', ' ')}</span>
                                <div className="bar-track">
                                    <div
                                        className="bar-fill"
                                        data-value={item.count}
                                        style={{
                                            width: `${(item.count / analytics.overview.totalIssues) * 100}%`,
                                            background: `linear-gradient(90deg, ${statusColors[item.status]}, ${statusColors[item.status]}88)`,
                                            minWidth: item.count > 0 ? '40px' : '0',
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* By Category */}
                <div className="chart-card">
                    <h3 className="chart-title">Issues by Category</h3>
                    <div className="bar-chart">
                        {analytics?.byCategory?.map((item) => (
                            <div key={item.category} className="bar-item">
                                <span className="bar-label">
                                    {categoryEmojis[item.category]} {item.category.replace('_', ' ')}
                                </span>
                                <div className="bar-track">
                                    <div
                                        className="bar-fill"
                                        data-value={item.count}
                                        style={{
                                            width: `${(item.count / maxCount) * 100}%`,
                                            background: `linear-gradient(90deg, ${categoryColors[item.category]}, ${categoryColors[item.category]}88)`,
                                            minWidth: item.count > 0 ? '40px' : '0',
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Issues */}
            <div className="table-container">
                <div className="table-header">
                    <h2 className="table-title">Recent Issues</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Issue</th>
                            <th>Category</th>
                            <th>Status</th>
                            <th>Priority</th>
                            <th>Reported By</th>
                        </tr>
                    </thead>
                    <tbody>
                        {analytics?.recentIssues?.map((issue) => (
                            <tr key={issue.id}>
                                <td style={{ fontWeight: 600 }}>{issue.title}</td>
                                <td>
                                    {categoryEmojis[issue.category]} {issue.category.replace('_', ' ')}
                                </td>
                                <td>
                                    <span className={`badge badge-${issue.status.toLowerCase().replace('_', '-')}`}>
                                        {issue.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td>
                                    <span className={`badge badge-${issue.priority.toLowerCase()}`}>
                                        {issue.priority}
                                    </span>
                                </td>
                                <td style={{ color: 'var(--text-muted)' }}>{issue.user?.name}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}
