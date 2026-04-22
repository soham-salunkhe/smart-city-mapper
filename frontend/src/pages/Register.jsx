// ============================================================
// Register Page
// ============================================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineMail, HiOutlineLockClosed, HiOutlineUserAdd, HiOutlineShieldCheck } from 'react-icons/hi';
import DarkVeil from '../components/Backgrounds/DarkVeil';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('CITIZEN');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            const res = await API.post('/auth/register', { name, email, password, role });
            login(res.data.token, res.data.user);
            toast.success('Account created! Welcome aboard!');
            // Navigate based on role
            if (role === 'ADMIN') navigate('/admin');
            else if (role === 'WORKER') navigate('/worker/issues');
            else navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                <DarkVeil speed={0.2} noiseIntensity={0.1} warpAmount={0.5} />
            </div>

            <Link to="/" className="auth-top-logo">
                <div className="auth-logo-icon">🏙️</div>
                <span className="auth-logo-text">CivicMap</span>
            </Link>

            <div className="auth-card slide-up" style={{ zIndex: 1, maxHeight: '90vh', overflowY: 'auto' }}>
                <div className="auth-header">
                    <h2 className="auth-title">Create Account</h2>
                    <p className="auth-subtitle">Join the CivicMap platform</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="role">
                            <HiOutlineShieldCheck style={{ marginRight: 6, verticalAlign: 'middle' }} />
                            Account Type
                        </label>
                        <select
                            id="role"
                            className="form-input"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            required
                        >
                            <option value="CITIZEN">Citizen</option>
                            <option value="WORKER">Worker</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="name">
                            <HiOutlineUser style={{ marginRight: 6, verticalAlign: 'middle' }} />
                            Full Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            className="form-input"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">
                            <HiOutlineMail style={{ marginRight: 6, verticalAlign: 'middle' }} />
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            className="form-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">
                            <HiOutlineLockClosed style={{ marginRight: 6, verticalAlign: 'middle' }} />
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            className="form-input"
                            placeholder="Min 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">
                            <HiOutlineLockClosed style={{ marginRight: 6, verticalAlign: 'middle' }} />
                            Confirm Password
                        </label>
                        <input
                            id="confirmPassword"
                            type="password"
                            className="form-input"
                            placeholder="Re-enter your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? (
                            'Creating account...'
                        ) : (
                            <>
                                <HiOutlineUserAdd /> Create Account
                            </>
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
}
