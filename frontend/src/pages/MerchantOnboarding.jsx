import React, { useState } from 'react';
import { fetchApi } from '../api/client';
import { Building2, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function MerchantOnboarding({ setMerchantId }) {
    const [businessName, setBusinessName] = useState('Starlight Local Cafe');
    const [mccCode, setMccCode] = useState('5812');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async () => {
        if (!businessName || !mccCode || mccCode.length !== 4) {
            alert('Please provide a valid 4-digit MCC code and Business Name.');
            return;
        }

        try {
            setLoading(true);
            const res = await fetchApi('/merchants/', {
                method: 'POST',
                body: JSON.stringify({
                    business_name: businessName,
                    mcc_code: mccCode
                })
            });
            // Update global state
            setMerchantId(res.merchant_id);
            alert(`Merchant Profile Created: ${res.merchant_id}`);
            navigate('/merchant/dashboard');
        } catch (err) {
            alert("Registration failed: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Merchant Onboarding</h1>
                <p>Register your small business to start using QuickGrab's AI engine.</p>
            </div>

            <div className="glass-card" style={{ padding: '40px', maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                    <div style={{
                        width: '48px', height: '48px', borderRadius: '12px',
                        background: 'rgba(235, 248, 255, 0.8)', color: 'var(--accent-blue)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <Building2 size={24} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0 }}>Business Profile</h3>
                        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Tell us about your store</p>
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Business Name</label>
                    <input
                        type="text"
                        className="input-field"
                        value={businessName}
                        onChange={e => setBusinessName(e.target.value)}
                        placeholder="e.g. Starlight Local Cafe"
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">MCC Code (4 digits)</label>
                    <input
                        type="text"
                        className="input-field"
                        value={mccCode}
                        onChange={e => setMccCode(e.target.value)}
                        maxLength={4}
                        placeholder="e.g. 5812 for Restaurants"
                    />
                </div>

                <button
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '24px', padding: '14px' }}
                    onClick={handleRegister}
                    disabled={loading}
                >
                    <Save size={18} style={{ marginRight: '8px' }} />
                    {loading ? 'Registering...' : 'Save & Continue to Dashboard'}
                </button>
            </div>
        </div>
    );
}
