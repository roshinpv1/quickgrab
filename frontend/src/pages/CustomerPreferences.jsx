import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { Settings2, MapPin, Save, Navigation, ChevronLeft, Coffee, ShoppingBag, Zap, Apple, UtensilsCrossed, Gamepad2, Dumbbell, Laptop } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = [
    { id: 'Coffee', label: 'Coffee', icon: Coffee, color: '#92400e' },
    { id: 'Apparel', label: 'Apparel', icon: ShoppingBag, color: '#7c3aed' },
    { id: 'Electronics', label: 'Electronics', icon: Laptop, color: '#2563eb' },
    { id: 'Groceries', label: 'Groceries', icon: Apple, color: '#16a34a' },
    { id: 'Restaurants', label: 'Restaurants', icon: UtensilsCrossed, color: '#dc2626' },
    { id: 'Entertainment', label: 'Entertainment', icon: Gamepad2, color: '#e11d48' },
    { id: 'Health & Fitness', label: 'Health', icon: Dumbbell, color: '#0891b2' },
    { id: 'General', label: 'General', icon: Zap, color: '#ca8a04' },
];

const CHANNELS = ['Online', 'In-Store', 'Omnichannel'];
const TIMES = ['Morning', 'Afternoon', 'Evening', 'All Day'];

export function CustomerPreferences() {
    const navigate = useNavigate();
    const [customerId] = useState('cust_mobile_1');
    const [displayName, setDisplayName] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [channel, setChannel] = useState('Omnichannel');
    const [timeOfDay, setTimeOfDay] = useState('All Day');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [radius, setRadius] = useState(10);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [locating, setLocating] = useState(false);

    // Load existing preferences on mount
    useEffect(() => {
        const loadPrefs = async () => {
            try {
                const res = await fetchApi(`/preferences/${customerId}`);
                if (res) {
                    setDisplayName(res.display_name || '');
                    setSelectedCategories(res.preferred_categories ? res.preferred_categories.split(',').filter(Boolean) : []);
                    setChannel(res.preferred_channels || 'Omnichannel');
                    setTimeOfDay(res.preferred_time_of_day || 'All Day');
                    setLatitude(res.latitude != null ? String(res.latitude) : '');
                    setLongitude(res.longitude != null ? String(res.longitude) : '');
                    setRadius(res.geo_radius_km || 10);
                }
            } catch {
                // No existing prefs, that's fine
            }
        };
        loadPrefs();
    }, [customerId]);

    const toggleCategory = (catId) => {
        setSelectedCategories(prev =>
            prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
        );
    };

    const useMyLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation not supported by your browser.');
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLatitude(pos.coords.latitude.toFixed(6));
                setLongitude(pos.coords.longitude.toFixed(6));
                setLocating(false);
            },
            (err) => {
                alert('Could not get location: ' + err.message);
                setLocating(false);
            },
            { enableHighAccuracy: true }
        );
    };

    const handleSave = async () => {
        setSaving(true);
        setSaved(false);
        try {
            await fetchApi('/preferences/', {
                method: 'POST',
                body: JSON.stringify({
                    customer_id: customerId,
                    display_name: displayName || null,
                    preferred_categories: selectedCategories.join(','),
                    preferred_channels: channel,
                    preferred_time_of_day: timeOfDay,
                    latitude: latitude ? parseFloat(latitude) : null,
                    longitude: longitude ? parseFloat(longitude) : null,
                    geo_radius_km: radius,
                }),
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            alert('Failed to save: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    const sectionTitle = {
        fontSize: '0.8rem',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: 'var(--text-muted)',
        marginBottom: '10px',
    };

    const chipBase = {
        padding: '8px 14px',
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: '500',
        cursor: 'pointer',
        transition: 'all 0.2s',
        border: '1.5px solid',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '20px', minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
            <div style={{
                width: '400px',
                height: '800px',
                backgroundColor: '#ffffff',
                borderRadius: '40px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.1), 0 0 0 10px #f1f5f9',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                position: 'relative',
            }}>
                {/* Status Bar */}
                <div style={{ height: '30px', display: 'flex', justifyContent: 'space-between', padding: '0 20px', alignItems: 'center', fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}>
                    <span>9:41</span>
                    <span onClick={() => navigate('/customer')} style={{ cursor: 'pointer', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ChevronLeft size={14} /> Back
                    </span>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <div style={{
                            width: '60px', height: '60px', borderRadius: '30px',
                            background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-blue))',
                            margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white',
                        }}>
                            <Settings2 size={28} />
                        </div>
                        <h2 style={{ fontSize: '1.3rem', margin: 0 }}>My Preferences</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '4px 0 0' }}>Personalize your offer feed</p>
                    </div>

                    {/* Display Name */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={sectionTitle}>Your Name</div>
                        <input
                            className="input-field"
                            placeholder="e.g. John Doe"
                            value={displayName}
                            onChange={e => setDisplayName(e.target.value)}
                            style={{ fontSize: '0.9rem' }}
                        />
                    </div>

                    {/* Category Chips */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={sectionTitle}>Preferred Categories</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {CATEGORIES.map(cat => {
                                const isSelected = selectedCategories.includes(cat.id);
                                const Icon = cat.icon;
                                return (
                                    <div
                                        key={cat.id}
                                        onClick={() => toggleCategory(cat.id)}
                                        style={{
                                            ...chipBase,
                                            backgroundColor: isSelected ? cat.color + '18' : '#f8fafc',
                                            borderColor: isSelected ? cat.color : '#e2e8f0',
                                            color: isSelected ? cat.color : '#64748b',
                                        }}
                                    >
                                        <Icon size={14} />
                                        {cat.label}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Channel */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={sectionTitle}>Preferred Channel</div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {CHANNELS.map(ch => (
                                <div
                                    key={ch}
                                    onClick={() => setChannel(ch)}
                                    style={{
                                        ...chipBase,
                                        flex: 1,
                                        justifyContent: 'center',
                                        backgroundColor: channel === ch ? 'var(--accent-blue)' + '15' : '#f8fafc',
                                        borderColor: channel === ch ? 'var(--accent-blue)' : '#e2e8f0',
                                        color: channel === ch ? 'var(--accent-blue)' : '#64748b',
                                    }}
                                >
                                    {ch}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Time of Day */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={sectionTitle}>Preferred Time</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {TIMES.map(t => (
                                <div
                                    key={t}
                                    onClick={() => setTimeOfDay(t)}
                                    style={{
                                        ...chipBase,
                                        backgroundColor: timeOfDay === t ? 'var(--accent-purple)' + '15' : '#f8fafc',
                                        borderColor: timeOfDay === t ? 'var(--accent-purple)' : '#e2e8f0',
                                        color: timeOfDay === t ? 'var(--accent-purple)' : '#64748b',
                                    }}
                                >
                                    {t}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Geo Location */}
                    <div style={{ marginBottom: '20px' }}>
                        <div style={sectionTitle}>
                            <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                            Your Location
                        </div>

                        <button
                            className="btn"
                            onClick={useMyLocation}
                            disabled={locating}
                            style={{
                                width: '100%',
                                padding: '12px',
                                marginBottom: '12px',
                                background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                                color: 'white',
                                borderRadius: '14px',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                            }}
                        >
                            <Navigation size={16} style={{ marginRight: '6px' }} />
                            {locating ? 'Getting Location...' : 'Use My Location'}
                        </button>

                        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Latitude</label>
                                <input
                                    className="input-field"
                                    placeholder="e.g. 12.9716"
                                    value={latitude}
                                    onChange={e => setLatitude(e.target.value)}
                                    style={{ fontSize: '0.85rem' }}
                                    type="number"
                                    step="any"
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Longitude</label>
                                <input
                                    className="input-field"
                                    placeholder="e.g. 77.5946"
                                    value={longitude}
                                    onChange={e => setLongitude(e.target.value)}
                                    style={{ fontSize: '0.85rem' }}
                                    type="number"
                                    step="any"
                                />
                            </div>
                        </div>

                        {/* Radius Slider */}
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Travel Radius</label>
                                <span style={{
                                    fontSize: '0.8rem',
                                    fontWeight: '700',
                                    color: 'var(--accent-blue)',
                                    background: 'rgba(59,130,246,0.1)',
                                    padding: '2px 10px',
                                    borderRadius: '12px',
                                }}>{radius} km</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="50"
                                value={radius}
                                onChange={e => setRadius(Number(e.target.value))}
                                style={{
                                    width: '100%',
                                    accentColor: 'var(--accent-blue)',
                                    height: '6px',
                                }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#94a3b8' }}>
                                <span>1 km</span>
                                <span>50 km</span>
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                        disabled={saving}
                        style={{
                            width: '100%',
                            padding: '16px',
                            borderRadius: '16px',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            marginTop: '8px',
                            marginBottom: '20px',
                            background: saved
                                ? 'linear-gradient(135deg, #10b981, #059669)'
                                : 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
                        }}
                    >
                        {saving ? 'Saving...' : saved ? '✓ Saved Successfully!' : <><Save size={18} style={{ marginRight: '6px' }} /> Save Preferences</>}
                    </button>
                </div>
            </div>
        </div>
    );
}
