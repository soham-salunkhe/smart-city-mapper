// ============================================================
// Worker Issues Dashboard
// ============================================================

import { useState, useEffect, useRef } from 'react';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import toast from 'react-hot-toast';
import {
    HiOutlineUpload,
    HiOutlineX,
    HiOutlinePhotograph,
    HiOutlineFilm,
    HiOutlineCheckCircle
} from 'react-icons/hi';

export default function WorkerIssues() {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submittingIssue, setSubmittingIssue] = useState(null);
    
    // Form and File state
    const [proofNote, setProofNote] = useState('');
    const [proofImage, setProofImage] = useState(null);
    const [proofVideo, setProofVideo] = useState(null);
    const [proofImagePreview, setProofImagePreview] = useState(null);
    const [saving, setSaving] = useState(false);

    const proofImageRef = useRef();
    const proofVideoRef = useRef();

    useEffect(() => {
        fetchIssues();
    }, []);

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const res = await API.get('/worker/issues');
            setIssues(res.data.issues);
        } catch (err) {
            console.error('Failed to fetch worker issues:', err);
            toast.error('Failed to load your tasks.');
        } finally {
            setLoading(false);
        }
    };

    const openSubmitModal = (issue) => {
        setSubmittingIssue(issue);
        setProofNote('');
        setProofImage(null);
        setProofVideo(null);
        setProofImagePreview(null);
    };

    const handleProofImageChange = (file) => {
        if (!file) return;
        setProofImage(file);
        const reader = new FileReader();
        reader.onload = (e) => setProofImagePreview(e.target.result);
        reader.readAsDataURL(file);
    };

    const handleProofDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) handleProofImageChange(file);
    };

    const handleSubmitProof = async () => {
        if (!proofImage) {
            toast.error('Proof image is required.');
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('proofImage', proofImage);
            if (proofVideo) formData.append('proofVideo', proofVideo);
            formData.append('proofNote', proofNote);

            await API.patch(`/worker/issues/${submittingIssue.id}/proof`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Proof submitted! Awaiting admin approval.');
            setSubmittingIssue(null);
            fetchIssues();
        } catch (err) {
            const msg = err.response?.data?.error || 'Failed to submit proof';
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
        });

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">My Tasks 📋</h1>
                <p className="page-subtitle">Issues assigned to you for resolution tracking</p>
            </div>

            {loading ? (
                <div className="spinner" />
            ) : (
                <div className="table-container fade-in">
                    <table>
                        <thead>
                            <tr>
                                <th>Issue</th>
                                <th>Address/Location</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Date Assigned</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {issues.map((issue) => (
                                <tr key={issue.id}>
                                    <td style={{ fontWeight: 600 }}>{issue.title}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>
                                        {issue.address ? issue.address : `${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)}`}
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
                                    <td style={{ color: 'var(--text-muted)' }}>{formatDate(issue.updatedAt)}</td>
                                    <td>
                                        {issue.status === 'IN_PROGRESS' || issue.status === 'PENDING' ? (
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => openSubmitModal(issue)}
                                            >
                                                <HiOutlineUpload /> Submit Proof
                                            </button>
                                        ) : issue.status === 'PROOF_SUBMITTED' ? (
                                            <span style={{ color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.9rem' }}>
                                                <HiOutlineCheckCircle /> Awaiting Approval
                                            </span>
                                        ) : (
                                            <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.9rem' }}>
                                                <HiOutlineCheckCircle /> Resolved
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {issues.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-state-icon">📋</div>
                            <h3 className="empty-state-title">No tasks assigned</h3>
                            <p className="empty-state-desc">You currently have no issues assigned to you.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Proof Submission Modal */}
            {submittingIssue && (
                <div className="modal-overlay" onClick={() => setSubmittingIssue(null)}>
                    <div className="modal-content" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Submit Resolution Proof</h2>
                            <button className="modal-close" onClick={() => setSubmittingIssue(null)}>
                                <HiOutlineX />
                            </button>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{submittingIssue.title}</p>
                        </div>

                        {/* Image Upload Zone */}
                        <div
                            id="proof-image-dropzone"
                            className={`proof-upload-zone ${proofImagePreview ? 'proof-upload-zone--has-file' : ''}`}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleProofDrop}
                            onClick={() => proofImageRef.current?.click()}
                            style={{ marginBottom: 12 }}
                        >
                            {proofImagePreview ? (
                                <div className="proof-image-preview-wrap">
                                    <img src={proofImagePreview} alt="Proof preview" className="proof-image-preview" />
                                    <button
                                        className="proof-remove-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setProofImage(null);
                                            setProofImagePreview(null);
                                        }}
                                    >
                                        <HiOutlineX />
                                    </button>
                                    <div className="proof-image-name">{proofImage?.name}</div>
                                </div>
                            ) : (
                                <>
                                    <HiOutlinePhotograph className="proof-upload-icon" />
                                    <div className="proof-upload-label">
                                        <strong>Click or drag</strong> to upload proof image
                                    </div>
                                    <div className="proof-upload-hint">JPEG, PNG, WebP — max 5MB • <strong>Required</strong></div>
                                </>
                            )}
                            <input
                                ref={proofImageRef}
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => handleProofImageChange(e.target.files[0])}
                            />
                        </div>

                        {/* Optional Video Upload */}
                        <div
                            id="proof-video-dropzone"
                            className="proof-video-zone"
                            onClick={() => proofVideoRef.current?.click()}
                            style={{ marginBottom: 12 }}
                        >
                            <HiOutlineFilm style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }} />
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                {proofVideo ? proofVideo.name : 'Add optional video proof (MP4/WebM — max 50MB)'}
                            </span>
                            {proofVideo && (
                                <button
                                    className="proof-video-remove"
                                    onClick={(e) => { e.stopPropagation(); setProofVideo(null); }}
                                >
                                    <HiOutlineX />
                                </button>
                            )}
                            <input
                                ref={proofVideoRef}
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime"
                                style={{ display: 'none' }}
                                onChange={(e) => setProofVideo(e.target.files[0])}
                            />
                        </div>

                        {/* Note area */}
                        <div className="form-group" style={{ marginTop: 12 }}>
                            <label>Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                            <textarea
                                className="form-input"
                                placeholder="Describe how the issue was resolved..."
                                value={proofNote}
                                onChange={(e) => setProofNote(e.target.value)}
                                rows={2}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                            <button
                                className="btn btn-primary"
                                onClick={handleSubmitProof}
                                disabled={saving || !proofImage}
                                style={{ flex: 1, opacity: (!proofImage) ? 0.5 : 1 }}
                            >
                                {saving ? 'Submitting...' : 'Submit to Admin'}
                            </button>
                            <button className="btn btn-secondary" onClick={() => setSubmittingIssue(null)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}
