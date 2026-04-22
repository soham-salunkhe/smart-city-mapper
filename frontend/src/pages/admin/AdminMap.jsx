// ============================================================
// Admin Live Map — All issues displayed on a Leaflet map
// ============================================================

import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom colored markers based on status
const createIcon = (color) =>
    new L.DivIcon({
        className: '',
        html: `<div style="
      width: 28px; height: 28px; border-radius: 50% 50% 50% 0;
      background: ${color}; transform: rotate(-45deg);
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    "></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -28],
    });

const statusIcons = {
    PENDING: createIcon('#f59e0b'),
    IN_PROGRESS: createIcon('#3b82f6'),
    RESOLVED: createIcon('#10b981'),
};

// Component to dynamically pan the map when center changes
function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center && center[0] && center[1]) {
            map.flyTo(center, map.getZoom(), { duration: 1.5 });
        }
    }, [center[0], center[1], map]);
    return null;
}

export default function AdminMap() {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ status: '', category: '', priority: '' });
    const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // India default

    useEffect(() => {
        fetchIssues();
    }, [filter]);

    const fetchIssues = async () => {
        try {
            const params = new URLSearchParams();
            if (filter.status) params.append('status', filter.status);
            if (filter.category) params.append('category', filter.category);
            if (filter.priority) params.append('priority', filter.priority);
            params.append('limit', '100');

            const res = await API.get(`/admin/issues?${params}`);
            const fetchedIssues = res.data.issues;
            setIssues(fetchedIssues);
            
            if (fetchedIssues.length > 0) {
                const avgLat = fetchedIssues.reduce((sum, i) => sum + i.latitude, 0) / fetchedIssues.length;
                const avgLng = fetchedIssues.reduce((sum, i) => sum + i.longitude, 0) / fetchedIssues.length;
                setMapCenter([avgLat, avgLng]);
            }
        } catch (err) {
            console.error('Failed to fetch issues:', err);
        } finally {
            setLoading(false);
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

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Live Issue Map 🗺️</h1>
                <p className="page-subtitle">All reported issues visualized on the city map</p>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <select
                    className="form-select"
                    style={{ width: 'auto', padding: '10px 40px 10px 14px' }}
                    value={filter.status}
                    onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                >
                    <option value="">All status</option>
                    <option value="PENDING">🟡 Pending</option>
                    <option value="IN_PROGRESS">🔵 In Progress</option>
                    <option value="RESOLVED">🟢 Resolved</option>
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

                <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {issues.length} issues shown
                    </span>
                    {/* Legend */}
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }}></span> Pending
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3b82f6' }}></span> In Progress
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }}></span> Resolved
                        </span>
                    </div>
                </div>
            </div>

            {/* Map */}
            <div className="map-container" style={{ height: 'calc(100vh - 250px)' }}>
                {loading ? (
                    <div className="spinner" />
                ) : (
                    <MapContainer
                        center={mapCenter}
                        zoom={13}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <MapUpdater center={mapCenter} />
                        {issues.map((issue) => (
                            <Marker
                                key={issue.id}
                                position={[issue.latitude, issue.longitude]}
                                icon={statusIcons[issue.status] || statusIcons.PENDING}
                            >
                                <Popup>
                                    <div style={{ minWidth: 200, fontFamily: 'Inter, sans-serif' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                            <span>{categoryEmojis[issue.category]}</span>
                                            <strong style={{ fontSize: '0.9rem' }}>{issue.title}</strong>
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: '#666', margin: '4px 0 8px' }}>
                                            {issue.description.substring(0, 100)}...
                                        </p>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: '0.75rem' }}>
                                            <span style={{
                                                padding: '2px 8px', borderRadius: 10,
                                                background: issue.status === 'PENDING' ? '#fef3c7' :
                                                    issue.status === 'IN_PROGRESS' ? '#dbeafe' : '#d1fae5',
                                                color: issue.status === 'PENDING' ? '#92400e' :
                                                    issue.status === 'IN_PROGRESS' ? '#1e40af' : '#065f46',
                                            }}>
                                                {issue.status.replace('_', ' ')}
                                            </span>
                                            <span style={{
                                                padding: '2px 8px', borderRadius: 10,
                                                background: '#f3f4f6', color: '#374151',
                                            }}>
                                                {issue.priority}
                                            </span>
                                        </div>
                                        <p style={{ fontSize: '0.7rem', color: '#999', marginTop: 8 }}>
                                            By {issue.user?.name} • {formatDate(issue.createdAt)}
                                        </p>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                )}
            </div>
        </Layout>
    );
}
