// ============================================================
// Report Issue Page — with Map Picker & Image Upload
// ============================================================

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import API from '../../api/client';
import Layout from '../../components/Layout/Layout';
import useGeolocation from '../../hooks/useGeolocation';
import toast from 'react-hot-toast';
import {
    HiOutlinePhotograph,
    HiOutlineLocationMarker,
    HiOutlinePaperAirplane,
    HiOutlineX,
    HiOutlineRefresh,
} from 'react-icons/hi';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component that handles map clicks
function MapClickHandler({ onLocationSelect }) {
    useMapEvents({
        click: (e) => {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

// Component to dynamically pan the map when center changes
function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center && center[0] && center[1]) {
            map.flyTo(center, 15, { duration: 1.5 });
        }
    }, [center[0], center[1], map]);
    return null;
}

const CATEGORIES = [
    { value: 'POTHOLE', label: '🕳️ Pothole' },
    { value: 'GARBAGE', label: '🗑️ Garbage Overflow' },
    { value: 'BROKEN_LIGHT', label: '💡 Broken Light' },
    { value: 'WATER_LEAK', label: '💧 Water Leak' },
    { value: 'ROAD_DAMAGE', label: '🛣️ Road Damage' },
    { value: 'NOISE', label: '🔊 Noise Complaint' },
    { value: 'OTHER', label: '📋 Other' },
];

export default function ReportIssue() {
    const { position } = useGeolocation();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        title: '',
        description: '',
        category: 'POTHOLE',
        latitude: null,
        longitude: null,
        address: '',
    });
    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // India default
    const [gettingLocation, setGettingLocation] = useState(false);

    // Update form with GPS position when available
    useEffect(() => {
        if (position.latitude && position.longitude) {
            setForm((prev) => ({
                ...prev,
                latitude: position.latitude,
                longitude: position.longitude,
            }));
            setMapCenter([position.latitude, position.longitude]);
        }
    }, [position]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleLocationSelect = (lat, lng) => {
        setForm({ ...form, latitude: lat, longitude: lng });
    };

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            toast.error('Geolocation is not supported by your browser');
            return;
        }

        setGettingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                setForm((prev) => ({
                    ...prev,
                    latitude: lat,
                    longitude: lng,
                }));
                setMapCenter([lat, lng]);
                setGettingLocation(false);
                toast.success('Location updated! 📍');
            },
            (err) => {
                setGettingLocation(false);
                toast.error('Failed to get location. Please allow location access or click on the map.');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0, // Don't use cached location
            }
        );
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (images.length + files.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
        }

        setImages([...images, ...files]);

        // Generate previews
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviews((prev) => [...prev, e.target.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
        setPreviews(previews.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.latitude || !form.longitude) {
            toast.error('Please select a location on the map');
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('description', form.description);
            formData.append('category', form.category);
            formData.append('latitude', form.latitude);
            formData.append('longitude', form.longitude);
            formData.append('address', form.address);

            images.forEach((img) => {
                formData.append('images', img);
            });

            await API.post('/issues', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Issue reported successfully! 🎉');
            navigate('/my-issues');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to report issue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Report an Issue 📝</h1>
                <p className="page-subtitle">Help improve your city by reporting infrastructure problems</p>
            </div>

            <div className="glass-card" style={{ maxWidth: 900 }}>
                <form onSubmit={handleSubmit}>
                    <div className="report-form">
                        {/* Title */}
                        <div className="form-group">
                            <label>Issue Title</label>
                            <input
                                type="text"
                                name="title"
                                className="form-input"
                                placeholder="e.g., Large pothole on Main Street"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Category */}
                        <div className="form-group">
                            <label>Category</label>
                            <select
                                name="category"
                                className="form-select"
                                value={form.category}
                                onChange={handleChange}
                            >
                                {CATEGORIES.map((cat) => (
                                    <option key={cat.value} value={cat.value}>
                                        {cat.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Description */}
                        <div className="form-group report-form-full">
                            <label>Description</label>
                            <textarea
                                name="description"
                                className="form-input"
                                placeholder="Describe the issue in detail..."
                                value={form.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Map — Click to select location */}
                        <div className="report-form-full">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    <HiOutlineLocationMarker style={{ marginRight: 6, verticalAlign: 'middle' }} />
                                    Location (Click on map to set)
                                </label>
                                <button
                                    type="button"
                                    onClick={getCurrentLocation}
                                    disabled={gettingLocation}
                                    className="btn btn-secondary"
                                    style={{
                                        padding: '6px 12px',
                                        fontSize: '0.8rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <HiOutlineRefresh 
                                        style={{ 
                                            animation: gettingLocation ? 'spin 1s linear infinite' : 'none',
                                            transform: gettingLocation ? 'rotate(0deg)' : 'none'
                                        }} 
                                    />
                                    {gettingLocation ? 'Getting Location...' : 'Use My Location'}
                                </button>
                            </div>
                            <div className="report-map">
                                <MapContainer
                                    center={mapCenter}
                                    zoom={14}
                                    style={{ height: '100%', width: '100%' }}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <MapUpdater center={mapCenter} />
                                    <MapClickHandler onLocationSelect={handleLocationSelect} />
                                    {form.latitude && form.longitude && (
                                        <Marker position={[form.latitude, form.longitude]} />
                                    )}
                                </MapContainer>
                            </div>
                            {form.latitude && (
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 8 }}>
                                    📍 {form.latitude.toFixed(6)}, {form.longitude.toFixed(6)}
                                </p>
                            )}
                        </div>

                        {/* Address */}
                        <div className="form-group report-form-full">
                            <label>Address (Optional)</label>
                            <input
                                type="text"
                                name="address"
                                className="form-input"
                                placeholder="e.g., Near City Mall, Main Street"
                                value={form.address}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Image Upload */}
                        <div className="report-form-full">
                            <label style={{ display: 'block', marginBottom: 8, fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <HiOutlinePhotograph style={{ marginRight: 6, verticalAlign: 'middle' }} />
                                Photos (Optional, max 5)
                            </label>
                            <div className="file-upload" onClick={() => fileInputRef.current?.click()}>
                                <div className="file-upload-icon">📸</div>
                                <div className="file-upload-text">Click to upload or drag and drop</div>
                                <div className="file-upload-hint">JPEG, PNG, GIF, WebP • Max 5MB each</div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    multiple
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    style={{ display: 'none' }}
                                />
                            </div>

                            {previews.length > 0 && (
                                <div className="file-preview">
                                    {previews.map((src, i) => (
                                        <div key={i} className="file-preview-item">
                                            <img src={src} alt={`Preview ${i + 1}`} />
                                            <button
                                                type="button"
                                                className="file-preview-remove"
                                                onClick={() => removeImage(i)}
                                            >
                                                <HiOutlineX />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit */}
                        <div className="report-form-full">
                            <button type="submit" className="btn btn-primary" disabled={loading}
                                style={{ width: '100%', padding: 16, fontSize: '1rem' }}>
                                {loading ? 'Submitting...' : (
                                    <>
                                        <HiOutlinePaperAirplane /> Submit Report
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
