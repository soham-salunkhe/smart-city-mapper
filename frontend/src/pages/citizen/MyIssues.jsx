// ============================================================
// My Issues Page — Citizen's issue list with status tracking
// Resolved issues show Before/After proof comparison.
// ============================================================

import { useState, useEffect } from 'react';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import { HiOutlineLocationMarker, HiOutlineClock, HiOutlineCheckCircle } from 'react-icons/hi';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5005';

export default function MyIssues() {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ status: '', category: '' });
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

    useEffect(() => {
        fetchIssues();
    }, [filter]);

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filter.status) params.append('status', filter.status);
            if (filter.category) params.append('category', filter.category);
            params.append('limit', '20');

            const res = await API.get(`/issues/my?${params}`);
            setIssues(res.data.issues);
            setPagination(res.data.pagination);
        } catch (err) {
            console.error('Failed to fetch issues:', err);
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

    const getPriorityBadge = (priority) => {
        const map = {
            LOW: 'badge-low',
            MEDIUM: 'badge-medium',
            HIGH: 'badge-high',
            CRITICAL: 'badge-critical',
        };
        return map[priority] || '';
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

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    const formatShortDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
        });

    // Helper: parse images (handles both comma-separated string and array)
    const getImageList = (images) => {
        if (!images) return [];
        if (Array.isArray(images)) return images;
        return images.split(',').filter(Boolean);
    };

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">My Issues 📋</h1>
                <p className="page-subtitle">{pagination.total} issue{pagination.total !== 1 ? 's' : ''} reported</p>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <select
                    className="form-select"
                    style={{ width: 'auto', padding: '10px 40px 10px 14px' }}
                    value={filter.status}
                    onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                >
                    <option value="">All status</option>
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                </select>
                <select
                    className="form-select"
                    style={{ width: 'auto', padding: '10px 40px 10px 14px' }}
                    value={filter.category}
                    onChange={(e) => setFilter({ ...filter, category: e.target.value })}
                >
                    <option value="">All Categories</option>
                    <option value="POTHOLE">Pothole</option>
                    <option value="GARBAGE">Garbage</option>
                    <option value="BROKEN_LIGHT">Broken Light</option>
                    <option value="WATER_LEAK">Water Leak</option>
                    <option value="ROAD_DAMAGE">Road Damage</option>
                    <option value="NOISE">Noise</option>
                    <option value="OTHER">Other</option>
                </select>
            </div>

            {loading ? (
                <div className="spinner" />
            ) : issues.length === 0 ? (
                <div className="glass-card empty-state">
                    <div className="empty-state-icon">🔍</div>
                    <h3 className="empty-state-title">No issues found</h3>
                    <p className="empty-state-desc">
                        {filter.status || filter.category
                            ? 'Try changing your filters.'
                            : 'You have not reported any issues yet.'}
                    </p>
                </div>
            ) : (
                <div className="issues-grid">
                    {issues.map((issue) => {
                        const imageList = getImageList(issue.images);
                        const isResolved = issue.status === 'RESOLVED';
                        const firstImage = imageList[0] || null;

                        return (
                            <div key={issue.id} className="issue-card">
                                <div className="issue-card-header">
                                    <span className="issue-card-category" style={{ color: `var(--cat-${issue.category.toLowerCase().replace('_', '-')})` }}>
                                        {categoryEmojis[issue.category]} {issue.category.replace('_', ' ')}
                                    </span>
                                    <span className={`badge ${getStatusBadge(issue.status)}`}>
                                        {issue.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <h3 className="issue-card-title">{issue.title}</h3>
                                <p className="issue-card-desc">{issue.description}</p>

                                {/* ── Before/After for resolved issues with proof ── */}
                                {isResolved && issue.proofImageUrl ? (
                                    <div className="before-after">
                                        <div className="before-after-panel">
                                            <div className="before-after-label before-after-label--before">Before</div>
                                            {firstImage ? (
                                                <img
                                                    src={`${API_BASE}${firstImage}`}
                                                    alt="Before"
                                                    className="before-after-img"
                                                />
                                            ) : (
                                                <div className="before-after-placeholder">
                                                    <span>No original photo</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="before-after-panel">
                                            <div className="before-after-label before-after-label--after">After</div>
                                            <img
                                                src={`${API_BASE}${issue.proofImageUrl}`}
                                                alt="After — Proof of resolution"
                                                className="before-after-img"
                                            />
                                        </div>
                                    </div>
                                ) : imageList.length > 0 ? (
                                    <div className="issue-card-images">
                                        {imageList.slice(0, 3).map((img, i) => (
                                            <img key={i} src={`${API_BASE}${img}`} alt={`Issue ${i + 1}`} />
                                        ))}
                                        {imageList.length > 3 && (
                                            <div style={{
                                                width: 60, height: 60, borderRadius: 'var(--radius-sm)',
                                                background: 'var(--bg-secondary)', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center',
                                                fontSize: '0.8rem', color: 'var(--text-muted)',
                                            }}>
                                                +{imageList.length - 3}
                                            </div>
                                        )}
                                    </div>
                                ) : null}

                                {/* Resolution metadata panel */}
                                {isResolved && issue.proofImageUrl && (
                                    <div className="resolution-details">
                                        <HiOutlineCheckCircle style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div className="resolution-detail-row">
                                                <strong>Resolved by</strong>
                                                <span>{issue.resolvedBy || 'City Admin'}</span>
                                            </div>
                                            {issue.resolvedAt && (
                                                <div className="resolution-detail-row">
                                                    <strong>Resolved on</strong>
                                                    <span>{formatShortDate(issue.resolvedAt)}</span>
                                                </div>
                                            )}
                                            {issue.proofNote && (
                                                <div className="resolution-note">"{issue.proofNote}"</div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="issue-card-meta">
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <HiOutlineLocationMarker />
                                        {issue.address || `${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)}`}
                                    </span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <HiOutlineClock />
                                        {formatDate(issue.createdAt)}
                                    </span>
                                </div>

                                {issue.assignedTo && (
                                    <div style={{
                                        marginTop: 12, padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                                        background: 'rgba(59,130,246,0.1)', fontSize: '0.8rem',
                                        color: 'var(--accent-blue)',
                                    }}>
                                        Assigned to: {issue.assignedTo}
                                    </div>
                                )}

                                <div style={{ marginTop: 12 }}>
                                    <span className={`badge ${getPriorityBadge(issue.priority)}`}>
                                        {issue.priority} Priority
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </Layout>
    );
}
