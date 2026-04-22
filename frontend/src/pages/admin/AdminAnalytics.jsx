// ============================================================
// Admin Analytics Page
// ============================================================

import { useState, useEffect } from 'react';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import {
    HiOutlineChartBar,
    HiOutlineTrendingUp,
} from 'react-icons/hi';

export default function AdminAnalytics() {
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
        PENDING: '#f59e0b',
        IN_PROGRESS: '#3b82f6',
        RESOLVED: '#10b981',
    };

    const categoryColors = {
        POTHOLE: '#ef4444',
        GARBAGE: '#f59e0b',
        BROKEN_LIGHT: '#8b5cf6',
        WATER_LEAK: '#3b82f6',
        ROAD_DAMAGE: '#f97316',
        NOISE: '#ec4899',
        OTHER: '#6b7280',
    };

    const priorityColors = {
        LOW: '#6b7280',
        MEDIUM: '#f59e0b',
        HIGH: '#f97316',
        CRITICAL: '#ef4444',
    };

    const categoryEmojis = {
        POTHOLE: '🕳️', GARBAGE: '🗑️', BROKEN_LIGHT: '💡',
        WATER_LEAK: '💧', ROAD_DAMAGE: '🛣️', NOISE: '🔊', OTHER: '📋',
    };

    if (loading) {
        return <Layout><div className="spinner" /></Layout>;
    }

    const total = analytics?.overview?.totalIssues || 1;
    const maxCat = Math.max(...(analytics?.byCategory?.map((c) => c.count) || [1]));
    const maxPri = Math.max(...(analytics?.byPriority?.map((p) => p.count) || [1]));

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Analytics & Insights 📈</h1>
                <p className="page-subtitle">Detailed breakdown of city issue data</p>
            </div>

            {/* Key Metrics */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <div className="stat-card">
                    <div className="stat-card-value" style={{ color: 'var(--primary)' }}>
                        {analytics?.overview?.totalIssues || 0}
                    </div>
                    <div className="stat-card-label">Total Issues</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-value" style={{ color: 'var(--status-pending)' }}>
                        {analytics?.overview?.todayCount || 0}
                    </div>
                    <div className="stat-card-label">Reported Today</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-value" style={{ color: 'var(--accent-blue)' }}>
                        {analytics?.overview?.thisWeekCount || 0}
                    </div>
                    <div className="stat-card-label">This Week</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-value" style={{ color: 'var(--accent-green)' }}>
                        {analytics?.overview?.resolutionRate}
                    </div>
                    <div className="stat-card-label">Resolution Rate</div>
                </div>
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
                {/* By Status - Donut-like visual */}
                <div className="chart-card">
                    <h3 className="chart-title"><HiOutlineChartBar style={{ marginRight: 8, verticalAlign: 'middle' }} />Status Distribution</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                            {analytics?.byStatus?.map((item) => {
                                const pct = ((item.count / total) * 100).toFixed(0);
                                return (
                                    <div key={item.status}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {item.status.replace('_', ' ')}
                                            </span>
                                            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{item.count} ({pct}%)</span>
                                        </div>
                                        <div className="bar-track" style={{ height: 12 }}>
                                            <div
                                                className="bar-fill"
                                                style={{
                                                    width: `${pct}%`,
                                                    background: statusColors[item.status],
                                                    minWidth: item.count > 0 ? '4px' : '0',
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* By Priority */}
                <div className="chart-card">
                    <h3 className="chart-title"><HiOutlineTrendingUp style={{ marginRight: 8, verticalAlign: 'middle' }} />Priority Breakdown</h3>
                    <div className="bar-chart">
                        {analytics?.byPriority?.map((item) => (
                            <div key={item.priority} className="bar-item">
                                <span className="bar-label">{item.priority}</span>
                                <div className="bar-track">
                                    <div
                                        className="bar-fill"
                                        data-value={item.count}
                                        style={{
                                            width: `${(item.count / maxPri) * 100}%`,
                                            background: `linear-gradient(90deg, ${priorityColors[item.priority]}, ${priorityColors[item.priority]}88)`,
                                            minWidth: item.count > 0 ? '40px' : '0',
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Category Breakdown - Full width */}
            <div className="chart-card" style={{ marginBottom: 32 }}>
                <h3 className="chart-title">Issues by Category</h3>
                <div className="bar-chart">
                    {analytics?.byCategory?.map((item) => (
                        <div key={item.category} className="bar-item">
                            <span className="bar-label" style={{ width: 140 }}>
                                {categoryEmojis[item.category]} {item.category.replace('_', ' ')}
                            </span>
                            <div className="bar-track">
                                <div
                                    className="bar-fill"
                                    data-value={item.count}
                                    style={{
                                        width: `${(item.count / maxCat) * 100}%`,
                                        background: `linear-gradient(90deg, ${categoryColors[item.category]}, ${categoryColors[item.category]}88)`,
                                        minWidth: item.count > 0 ? '40px' : '0',
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
}
