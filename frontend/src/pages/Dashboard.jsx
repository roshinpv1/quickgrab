import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { TrendingUp, Users, Target, Activity } from 'lucide-react';

export function Dashboard({ merchantId }) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!merchantId) return;

        const loadScore = async () => {
            try {
                setLoading(true);
                const res = await fetchApi(`/growth/merchant/${merchantId}`);
                setData(res);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadScore();
    }, [merchantId]);

    if (loading) return <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>Analyzing Merchant Intelligence...</div>;
    if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
    if (!data) return <div>No data available</div>;

    const MetricCard = ({ title, value, icon, color }) => (
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="flex-between">
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{title}</h3>
                <div style={{ color: color }}>{icon}</div>
            </div>
            <div>
                <span style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-main)' }}>{value}</span>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1>Growth Intelligence Dashboard</h1>
                <p>AI-driven insights based on your payment-linked rewards.</p>
            </div>

            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px'
            }}>
                {/* Main Growth Score Card */}
                <div className="glass-panel" style={{
                    padding: '32px', gridColumn: '1 / -1',
                    background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(139, 92, 246, 0.1))'
                }}>
                    <div className="flex-between">
                        <div>
                            <h2 style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Global Growth Score</h2>
                            <div style={{
                                fontSize: '4rem', fontWeight: '800',
                                background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                            }}>
                                {data.growth_score}
                            </div>
                        </div>
                        <Activity size={80} color="var(--accent-purple)" strokeWidth={1} style={{ opacity: 0.2 }} />
                    </div>
                    <p style={{ marginTop: '16px' }}>{data.details}</p>
                </div>

                {/* Secondary Metrics */}
                <MetricCard
                    title="Revenue Uplift"
                    value={`${data.revenue_uplift_pct}%`}
                    icon={<TrendingUp size={24} />}
                    color="var(--accent-cyan)"
                />
                <MetricCard
                    title="Repeat Visit Increase"
                    value={`${data.repeat_visit_increase_pct}%`}
                    icon={<Users size={24} />}
                    color="var(--accent-blue)"
                />
                <MetricCard
                    title="Budget Efficiency"
                    value={`${data.budget_efficiency_pct}%`}
                    icon={<Target size={24} />}
                    color="var(--accent-purple)"
                />
            </div>
        </div>
    );
}
