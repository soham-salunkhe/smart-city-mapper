// ============================================================
// useGeolocation Hook
// ============================================================
// Wraps navigator.geolocation to auto-capture the user's
// GPS coordinates when reporting an issue.
// ============================================================

import { useState, useEffect } from 'react';

export default function useGeolocation() {
    const [position, setPosition] = useState({ latitude: null, longitude: null });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setPosition({
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude,
                });
                setLoading(false);
            },
            (err) => {
                setError(err.message);
                // Fallback to a default location (Mumbai)
                setPosition({ latitude: 19.076, longitude: 72.8777 });
                setLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000, // Cache for 5 minutes
            }
        );
    }, []);

    return { position, error, loading };
}
