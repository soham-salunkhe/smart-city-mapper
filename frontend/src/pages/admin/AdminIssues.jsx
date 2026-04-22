// ============================================================
// Admin Issues — Manage all issues (filter, update, assign)
// Now enforces Proof of Resolution before marking RESOLVED.
// ============================================================

import { useState, useEffect, useRef } from 'react';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import toast from 'react-hot-toast';
import {
    HiOutlinePencil,
    HiOutlineX,
    HiOutlineSearch,
    HiOutlinePhotograph,
    HiOutlineCheckCircle,
    HiOutlineFilm,
    HiOutlineExclamationCircle,
} from 'react-icons/hi';

export default function AdminIssues() {
    const [issues, setIssues] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ status: '', category: '', priority: '', search: '' });
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [editingIssue, setEditingIssue] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [proofError, setProofError] = useState('');
    const [saving, setSaving] = useState(false);
    const [lightboxUrl, setLightboxUrl] = useState(null);

    useEffect(() => {
        fetchIssues();
        fetchWorkers();
    }, [filter]);

    const fetchWorkers = async () => {
        try {
            const res = await API.get('/admin/workers');
            setWorkers(res.data.workers);
        } catch (err) {
            console.error('Failed to fetch workers', err);
        }
    };

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filter.status) params.append('status', filter.status);
            if (filter.category) params.append('category', filter.category);
            if (filter.priority) params.append('priority', filter.priority);
            if (filter.search) params.append('search', filter.search);
            params.append('limit', '20');

            const res = await API.get(`/admin/issues?${params}`);
            setIssues(res.data.issues);
            setPagination(res.data.pagination);
        } catch (err) {
            console.error('Failed to fetch issues:', err);
        } finally {
            setLoading(false);
        }
    };

    const openEdit = (issue) => {
        setEditingIssue(issue);
        setEditForm({
            status: issue.status,
            priority: issue.priority,
            workerId: issue.workerId || '',
            adminNotes: issue.adminNotes || '',
        });
        setProofError('');
    };

    const hasProofSubmitted = editingIssue && editingIssue.status === 'PROOF_SUBMITTED';
    const isResolved = editingIssue && editingIssue.status === 'RESOLVED';

    const handleUpdate = async () => {
        setSaving(true);
        try {
            await API.patch(`/admin/issues/${editingIssue.id}`, {
                status: editForm.status,
                priority: editForm.priority,
                workerId: editForm.workerId,
                adminNotes: editForm.adminNotes
            });

            toast.success('Issue updated!');
            setEditingIssue(null);
            fetchIssues();
        } catch (err) {
            const msg = err.response?.data?.error || 'Failed to update issue';
            toast.error(msg);
            setProofError(msg);
        } finally {
            setSaving(false);
        }
    };

    const handleApprove = async () => {
        setSaving(true);
        try {
            await API.post(`/admin/issues/${editingIssue.id}/approve`);
            toast.success('Proof approved! Issue resolved.');
            setEditingIssue(null);
            fetchIssues();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to approve proof');
        } finally {
            setSaving(false);
        }
    };

    const handleReject = async () => {
        setSaving(true);
        try {
            await API.post(`/admin/issues/${editingIssue.id}/reject`);
            toast.success('Proof rejected. Issue returned to in progress.');
            setEditingIssue(null);
            fetchIssues();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to reject proof');
        } finally {
            setSaving(false);
        }
    };

    const categoryEmojis = {
        POTHOLE: '🕳️', GARBAGE: '🗑️', BROKEN_LIGHT: '💡',
        WATER_LEAK: '💧', ROAD_DAMAGE: '🛣️', NOISE: '🔊', OTHER: '📋',
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
        });

    const apiBase = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5005';

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Manage Issues 📋</h1>
                <p className="page-subtitle">{pagination.total} total issues</p>
            </div>

            {/* Search & Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: '1 1 250px' }}>
                    <HiOutlineSearch style={{
                        position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                        color: 'var(--text-muted)', fontSize: '1.1rem',
                    }} />
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search issues..."
                        style={{ paddingLeft: 40 }}
                        value={filter.search}
                        onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                    />
                </div>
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
                <select
                    className="form-select"
                    style={{ width: 'auto', padding: '10px 40px 10px 14px' }}
                    value={filter.priority}
                    onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
                >
                    <option value="">All Priorities</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                </select>
            </div>

            {/* Issues Table */}
            {loading ? (
                <div className="spinner" />
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Issue</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Reporter</th>
                                <th>Assigned To</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {issues.map((issue) => (
                                <tr key={issue.id}>
                                    <td style={{ fontWeight: 600, maxWidth: 200 }}>
                                        {issue.title}
                                        {issue.proofImageUrl && (
                                            <span className="proof-badge-inline" title="Proof submitted">✅</span>
                                        )}
                                    </td>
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
                                    <td style={{ color: 'var(--text-secondary)' }}>{issue.user?.name}</td>
                                    <td style={{ color: issue.workerId ? 'var(--accent-blue)' : 'var(--text-muted)' }}>
                                        {issue.workerId ? (workers.find(w => w.id === issue.workerId)?.name || 'Worker') : '—'}
                                    </td>
                                    <td style={{ color: 'var(--text-muted)' }}>{formatDate(issue.createdAt)}</td>
                                     <td>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => openEdit(issue)}
                                            >
                                                <HiOutlinePencil /> Edit
                                            </button>
                                            {issue.status === 'PROOF_SUBMITTED' && issue.proofImageUrl && (
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    style={{ background: 'var(--accent-blue)', borderColor: 'var(--accent-blue)' }}
                                                    onClick={() => setLightboxUrl(`${apiBase}${issue.proofImageUrl}`)}
                                                >
                                                    🔍 Proof
                                                </button>
                                            )}
                                        </div>
                                     </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {issues.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-state-icon">🔍</div>
                            <h3 className="empty-state-title">No issues found</h3>
                            <p className="empty-state-desc">Try adjusting your filters.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Edit Modal */}
            {editingIssue && (
                <div className="modal-overlay" onClick={() => setEditingIssue(null)}>
                    <div className="modal-content" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Edit Issue</h2>
                            <button className="modal-close" onClick={() => setEditingIssue(null)}>
                                <HiOutlineX />
                            </button>
                        </div>

                        <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{editingIssue.title}</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
                            {editingIssue.description.substring(0, 150)}{editingIssue.description.length > 150 ? '...' : ''}
                        </p>

                        <div className="form-group">
                            <label>Status</label>
                            <select
                                className="form-select"
                                value={editForm.status}
                                onChange={(e) => {
                                    setEditForm({ ...editForm, status: e.target.value });
                                    setProofError('');
                                }}
                                disabled={isResolved || hasProofSubmitted}
                            >
                                <option value="PENDING">Pending</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="PROOF_SUBMITTED">Proof Submitted</option>
                                <option value="RESOLVED" disabled>Resolved (Approval Required)</option>
                            </select>
                        </div>

                        {/* ── Proof Verification Section ────────────────────── */}
                        {isResolved && editingIssue.proofImageUrl ? (
                            <div className="proof-submitted-banner">
                                <HiOutlineCheckCircle style={{ fontSize: '1.3rem', color: 'var(--accent-green)' }} />
                                <div>
                                    <div style={{ fontWeight: 700, color: 'var(--accent-green)' }}>Issue Resolved</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        Resolved by {editingIssue.resolvedBy || 'Admin'} on{' '}
                                        {editingIssue.resolvedAt
                                            ? new Date(editingIssue.resolvedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                                            : '—'}
                                    </div>
                                </div>
                                <img
                                    src={`${apiBase}${editingIssue.proofImageUrl}`}
                                    alt="Proof"
                                    onClick={() => setLightboxUrl(`${apiBase}${editingIssue.proofImageUrl}`)}
                                    style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', marginLeft: 'auto', border: '1px solid var(--border)', cursor: 'zoom-in' }}
                                />
                            </div>
                        ) : hasProofSubmitted ? (
                            <div className="proof-submitted-banner" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', width: '100%', gap: 12, alignItems: 'center' }}>
                                    <img
                                        src={`${apiBase}${editingIssue.proofImageUrl}`}
                                        alt="Proof"
                                        onClick={() => setLightboxUrl(`${apiBase}${editingIssue.proofImageUrl}`)}
                                        style={{ width: 120, height: 80, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)', cursor: 'zoom-in' }}
                                    />
                                    <div>
                                        <div style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>Awaiting Verification</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                            Worker submitted proof. Please verify.
                                        </div>
                                    </div>
                                </div>
                                {editingIssue.proofNote && (
                                    <div style={{ marginTop: 12, fontSize: '0.85rem', background: 'var(--bg-secondary)', padding: '8px', borderRadius: '4px', width: '100%' }}>
                                        <strong>Note:</strong> {editingIssue.proofNote}
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: 12, marginTop: 12, width: '100%' }}>
                                    <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={handleApprove} disabled={saving}>
                                        ✅ Approve Resolution
                                    </button>
                                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, color: 'var(--accent-red)' }} onClick={handleReject} disabled={saving}>
                                        ❌ Reject Proof
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="proof-section-header">
                                <span className="proof-section-title">📸 Proof of Resolution</span>
                                <span className="proof-section-hint">Waiting for assigned worker to submit proof.</span>
                            </div>
                        )}

                        {proofError && (
                            <div className="proof-error">
                                <HiOutlineExclamationCircle />
                                {proofError}
                            </div>
                        )}

                        <div className="form-group">
                            <label>Priority</label>
                            <select
                                className="form-select"
                                value={editForm.priority}
                                onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Assign To (Worker)</label>
                            <select
                                className="form-select"
                                value={editForm.workerId}
                                onChange={(e) => setEditForm({ ...editForm, workerId: e.target.value })}
                            >
                                <option value="">Unassigned</option>
                                {workers.map(w => (
                                    <option key={w.id} value={w.id}>{w.name} ({w.email})</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Admin Notes</label>
                            <textarea
                                className="form-input"
                                placeholder="Internal notes..."
                                value={editForm.adminNotes}
                                onChange={(e) => setEditForm({ ...editForm, adminNotes: e.target.value })}
                                rows={3}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                            <button
                                id="save-issue-btn"
                                className="btn btn-primary"
                                onClick={handleUpdate}
                                disabled={saving || hasProofSubmitted || isResolved}
                                style={{ flex: 1, opacity: (hasProofSubmitted || isResolved) ? 0.5 : 1 }}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button className="btn btn-secondary" onClick={() => setEditingIssue(null)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Proof Lightbox */}
            {lightboxUrl && (
                <div
                    className="modal-overlay"
                    onClick={() => setLightboxUrl(null)}
                    style={{ zIndex: 9999, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setLightboxUrl(null)}
                            style={{
                                position: 'absolute', top: -40, right: 0,
                                background: 'none', border: 'none', color: '#fff',
                                fontSize: '1.8rem', cursor: 'pointer', lineHeight: 1
                            }}
                        >
                            <HiOutlineX />
                        </button>
                        <img
                            src={lightboxUrl}
                            alt="Proof"
                            style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: 12, objectFit: 'contain', boxShadow: '0 8px 48px rgba(0,0,0,0.6)' }}
                        />
                        <a
                            href={lightboxUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ display: 'block', textAlign: 'center', marginTop: 12, color: 'var(--accent-blue)', fontSize: '0.85rem' }}
                        >
                            Open full size ↗
                        </a>
                    </div>
                </div>
            )}
        </Layout>
    );
}
