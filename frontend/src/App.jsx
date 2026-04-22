// ============================================================
// App.jsx — Main Router
// ============================================================

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Public pages
import Home from './pages/Home';
import ProtectedRoute from './components/Layout/ProtectedRoute';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';

// Citizen pages
import CitizenDashboard from './pages/citizen/Dashboard';
import ReportIssue from './pages/citizen/ReportIssue';
import MyIssues from './pages/citizen/MyIssues';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMap from './pages/admin/AdminMap';
import AdminIssues from './pages/admin/AdminIssues';
import AdminAnalytics from './pages/admin/AdminAnalytics';

// Worker pages
import WorkerIssues from './pages/worker/WorkerIssues';

export default function App() {
    const { isAuthenticated, isAdmin, user, loading } = useAuth();

    if (loading) {
        return <div className="spinner" style={{ minHeight: '100vh' }} />;
    }

    return (
        <Routes>
            {/* Public landing page */}
            <Route path="/" element={<Home />} />

            {/* Auth routes */}
            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to={isAdmin ? '/admin' : user?.role === 'WORKER' ? '/worker/issues' : '/dashboard'} replace />
                        : <Login />
                }
            />
            <Route
                path="/register"
                element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />}
            />

            {/* Citizen routes */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <CitizenDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/report"
                element={
                    <ProtectedRoute>
                        <ReportIssue />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/my-issues"
                element={
                    <ProtectedRoute>
                        <MyIssues />
                    </ProtectedRoute>
                }
            />

            {/* Admin routes */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute adminOnly>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/map"
                element={
                    <ProtectedRoute adminOnly>
                        <AdminMap />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/issues"
                element={
                    <ProtectedRoute adminOnly>
                        <AdminIssues />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/analytics"
                element={
                    <ProtectedRoute adminOnly>
                        <AdminAnalytics />
                    </ProtectedRoute>
                }
            />

            {/* Worker routes */}
            <Route
                path="/worker/issues"
                element={
                    <ProtectedRoute>
                        <WorkerIssues />
                    </ProtectedRoute>
                }
            />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
