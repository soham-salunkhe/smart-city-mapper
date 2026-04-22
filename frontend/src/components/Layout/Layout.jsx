// ============================================================
// Layout Component — Sidebar + Main Content
// ============================================================

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    HiOutlineHome,
    HiOutlinePlusCircle,
    HiOutlineClipboardList,
    HiOutlineMap,
    HiOutlineChartBar,
    HiOutlineLogout,
    HiOutlineCog,
} from 'react-icons/hi';

export default function Layout({ children }) {
    const { user, logout, isAdmin } = useAuth();
    const isWorker = user?.role === 'WORKER';
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const citizenLinks = [
        { to: '/dashboard', icon: <HiOutlineHome />, label: 'Dashboard' },
        { to: '/report', icon: <HiOutlinePlusCircle />, label: 'Report Issue' },
        { to: '/my-issues', icon: <HiOutlineClipboardList />, label: 'My Issues' },
    ];

    const adminLinks = [
        { to: '/admin', icon: <HiOutlineHome />, label: 'Overview' },
        { to: '/admin/map', icon: <HiOutlineMap />, label: 'Live Map' },
        { to: '/admin/issues', icon: <HiOutlineClipboardList />, label: 'All Issues' },
        { to: '/admin/analytics', icon: <HiOutlineChartBar />, label: 'Analytics' },
    ];

    const workerLinks = [
        { to: '/worker/issues', icon: <HiOutlineClipboardList />, label: 'My Tasks' },
    ];

    const links = isAdmin ? adminLinks : isWorker ? workerLinks : citizenLinks;

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="sidebar-logo-icon">🏙️</div>
                        <span className="sidebar-logo-text">CivicMap</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.to === '/admin' || link.to === '/dashboard'}
                            className={({ isActive }) =>
                                `nav-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <span className="nav-link-icon">{link.icon}</span>
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user?.name || 'User'}</div>
                            <div className="sidebar-user-role">{user?.role || 'Citizen'}</div>
                        </div>
                    </div>
                    <button
                        className="nav-link"
                        onClick={handleLogout}
                        style={{ width: '100%', marginTop: 8, color: 'var(--accent-red)' }}
                    >
                        <span className="nav-link-icon"><HiOutlineLogout /></span>
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content fade-in">
                {children}
            </main>
        </div>
    );
}
