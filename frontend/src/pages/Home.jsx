// ============================================================
// Home Page — Landing Page for CivicMap
// ============================================================

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    HiOutlineLocationMarker,
    HiOutlineLightningBolt,
    HiOutlineShieldCheck,
    HiOutlineChartBar,
    HiOutlineUsers,
    HiOutlineMap,
    HiOutlineArrowRight,
    HiOutlineCheckCircle,
    HiOutlineClock,
    HiOutlineGlobe,
} from 'react-icons/hi';
import DarkVeil from '../components/Backgrounds/DarkVeil';

export default function Home() {
    const { isAuthenticated, isAdmin } = useAuth();

    const features = [
        {
            icon: <HiOutlineLocationMarker />,
            title: 'Pinpoint Issues',
            desc: 'Drop a pin on the exact location of any infrastructure problem — potholes, broken lights, water leaks, and more.',
            color: 'var(--accent-red)',
        },
        {
            icon: <HiOutlineLightningBolt />,
            title: 'Real-Time Tracking',
            desc: 'Follow your reported issues from submission to resolution with live status updates and notifications.',
            color: 'var(--accent-yellow)',
        },
        {
            icon: <HiOutlineShieldCheck />,
            title: 'Priority Triage',
            desc: 'Issues are automatically categorized and prioritized so critical problems get addressed first.',
            color: 'var(--accent-green)',
        },
        {
            icon: <HiOutlineChartBar />,
            title: 'City Analytics',
            desc: 'Admins get powerful dashboards with heat maps, trend charts, and resolution metrics at a glance.',
            color: 'var(--accent-blue)',
        },
        {
            icon: <HiOutlineMap />,
            title: 'Interactive Map',
            desc: 'Visualize all city issues on a beautiful, filterable map with clustering and category overlays.',
            color: 'var(--accent-purple)',
        },
        {
            icon: <HiOutlineUsers />,
            title: 'Community Driven',
            desc: 'Empower every citizen to participate in making their city better — one report at a time.',
            color: 'var(--accent-cyan)',
        },
    ];

    const stats = [
        { value: '10K+', label: 'Issues Resolved', icon: <HiOutlineCheckCircle /> },
        { value: '24/7', label: 'Monitoring', icon: <HiOutlineClock /> },
        { value: '50+', label: 'City Zones', icon: <HiOutlineGlobe /> },
        { value: '98%', label: 'Satisfaction', icon: <HiOutlineUsers /> },
    ];

    const steps = [
        { num: '01', title: 'Spot an Issue', desc: 'See a pothole, broken streetlight, or any infrastructure problem in your neighborhood.' },
        { num: '02', title: 'Report It', desc: 'Pin the location on the map, add a photo and description, then submit in under 30 seconds.' },
        { num: '03', title: 'Track Progress', desc: 'Watch as your report moves through triage, assignment, and resolution stages in real time.' },
    ];

    return (
        <div className="home-page">
            {/* ─── Navbar ─────────────────────────────────────────── */}
            <nav className="home-nav" id="home-navbar">
                <div className="home-nav-inner container">
                    <Link to="/" className="home-nav-logo">
                        <span className="home-nav-logo-icon">🏙️</span>
                        <span className="home-nav-logo-text">CivicMap</span>
                    </Link>
                    <div className="home-nav-links">
                        <a href="#features" className="home-nav-link">Features</a>
                        <a href="#how-it-works" className="home-nav-link">How It Works</a>
                        {isAuthenticated ? (
                            <Link
                                to={isAdmin ? '/admin' : '/dashboard'}
                                className="btn btn-primary btn-sm"
                                id="home-cta-nav"
                            >
                                Go to Dashboard <HiOutlineArrowRight />
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="home-nav-link" id="home-login-link">Sign In</Link>
                                <Link to="/register" className="btn btn-primary btn-sm" id="home-register-btn">
                                    Get Started <HiOutlineArrowRight />
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* ─── Hero Section ───────────────────────────────────── */}
            <section className="home-hero" id="home-hero" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                    <DarkVeil speed={0.1} noiseIntensity={0.05} warpAmount={0.2} />
                </div>

                <div className="container home-hero-content" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="home-hero-badge slide-up">
                        <HiOutlineLightningBolt /> Empowering Smarter Cities
                    </div>
                    <h1 className="home-hero-title slide-up">
                        Report. Track.<br />
                        <span className="home-hero-gradient">Transform Your City.</span>
                    </h1>
                    <p className="home-hero-desc slide-up">
                        CivicMap puts the power of civic engagement in your hands.
                        Report infrastructure issues, track resolutions in real-time, and help
                        build a better city for everyone.
                    </p>
                    <div className="home-hero-actions slide-up">
                        {isAuthenticated ? (
                            <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-lg" id="home-hero-cta">
                                Open Dashboard <HiOutlineArrowRight />
                            </Link>
                        ) : (
                            <>
                                <Link to="/register" className="btn btn-primary btn-lg" id="home-hero-cta">
                                    Start Reporting <HiOutlineArrowRight />
                                </Link>
                                <Link to="/login" className="btn btn-secondary btn-lg" id="home-hero-login">
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Floating city illustration */}
                <div className="home-hero-visual slide-up">
                    <div className="home-hero-map-mock">
                        <div className="home-hero-map-pin home-hero-map-pin--1">📍</div>
                        <div className="home-hero-map-pin home-hero-map-pin--2">🚧</div>
                        <div className="home-hero-map-pin home-hero-map-pin--3">💡</div>
                        <div className="home-hero-map-pin home-hero-map-pin--4">🔧</div>
                        <div className="home-hero-map-grid" />
                        <div className="home-hero-map-pulse" />
                    </div>
                </div>
            </section>

            {/* ─── Stats Bar ──────────────────────────────────────── */}
            <section className="home-stats" id="home-stats">
                <div className="container">
                    <div className="home-stats-grid">
                        {stats.map((s, i) => (
                            <div className="home-stat-item" key={i}>
                                <span className="home-stat-icon">{s.icon}</span>
                                <span className="home-stat-value">{s.value}</span>
                                <span className="home-stat-label">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── Features Section ───────────────────────────────── */}
            <section className="home-features" id="features">
                <div className="container">
                    <div className="home-section-header">
                        <span className="home-section-tag">Features</span>
                        <h2 className="home-section-title">Everything You Need to Improve Your City</h2>
                        <p className="home-section-desc">
                            A comprehensive platform designed for citizens and city administrators alike.
                        </p>
                    </div>
                    <div className="home-features-grid">
                        {features.map((f, i) => (
                            <div className="home-feature-card glass-card" key={i}>
                                <div
                                    className="home-feature-icon"
                                    style={{ background: `${f.color}20`, color: f.color }}
                                >
                                    {f.icon}
                                </div>
                                <h3 className="home-feature-title">{f.title}</h3>
                                <p className="home-feature-desc">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── How It Works ───────────────────────────────────── */}
            <section className="home-how" id="how-it-works">
                <div className="container">
                    <div className="home-section-header">
                        <span className="home-section-tag">How It Works</span>
                        <h2 className="home-section-title">Three Simple Steps</h2>
                        <p className="home-section-desc">
                            Reporting a city issue has never been easier.
                        </p>
                    </div>
                    <div className="home-steps">
                        {steps.map((s, i) => (
                            <div className="home-step" key={i}>
                                <div className="home-step-num">{s.num}</div>
                                <h3 className="home-step-title">{s.title}</h3>
                                <p className="home-step-desc">{s.desc}</p>
                                {i < steps.length - 1 && (
                                    <div className="home-step-connector" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── CTA Section ────────────────────────────────────── */}
            <section className="home-cta" id="home-cta-section">
                <div className="container">
                    <div className="home-cta-card">
                        <div className="home-cta-orb home-cta-orb--1" />
                        <div className="home-cta-orb home-cta-orb--2" />
                        <h2 className="home-cta-title">Ready to Make Your City Better?</h2>
                        <p className="home-cta-desc">
                            Join thousands of citizens already making a difference. Sign up today
                            and start reporting issues in your neighborhood.
                        </p>
                        {isAuthenticated ? (
                            <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-lg" id="home-cta-bottom">
                                Go to Dashboard <HiOutlineArrowRight />
                            </Link>
                        ) : (
                            <Link to="/register" className="btn btn-primary btn-lg" id="home-cta-bottom">
                                Create Free Account <HiOutlineArrowRight />
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* ─── Footer ─────────────────────────────────────────── */}
            <footer className="home-footer" id="home-footer">
                <div className="container">
                    <div className="home-footer-inner">
                        <div className="home-footer-brand">
                            <span className="home-nav-logo-icon">🏙️</span>
                            <span className="home-nav-logo-text">CivicMap</span>
                        </div>
                        <p className="home-footer-copy">
                            &copy; {new Date().getFullYear()} CivicMap. Built for better cities.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
