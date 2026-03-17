import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { Landmark, Users, TrendingUp, Cpu } from 'lucide-react';

export function BankAdmin() {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSystemData = async () => {
            try {
                // To mock the ecosystem metrics, we pull all campaigns and aggregate
                const res = await fetchApi('/campaigns/');
                setCampaigns(res || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSystemData();
    }, []);

    if (loading) return <div style={{ padding: '40px' }}>Loading global ecosystem metrics...</div>;

    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE').length;
    const totalBudgetInjected = campaigns.reduce((acc, curr) => acc + (curr.budget_limit || 0), 0);
    const totalBudgetSpent = campaigns.reduce((acc, curr) => acc + ((curr.budget_limit || 0) - (curr.remaining_budget || 0)), 0);

    const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
        <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: color, color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <Icon size={24} />
                </div>
            </div>
            <h3 style={{ fontSize: '2rem', margin: '0 0 8px' }}>{value}</h3>
            <p style={{ margin: 0, fontWeight: '600', color: '#1e293b' }}>{title}</p>
            {subtitle && <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
    );

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1>CodeMind Bank Command Center</h1>
                    <p>Global ecosystem aggregated intelligence from SQLite and LanceDB.</p>
                </div>
                <div style={{ background: 'rgba(14, 165, 233, 0.1)', color: 'var(--accent-blue)', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold' }}>
                    <span style={{ display: 'inline-block', width: '8px', height: '8px', background: 'var(--accent-blue)', borderRadius: '50%', marginRight: '8px' }}></span>
                    System Online
                </div>
            </div>

            <div className="grid-3">
                <StatCard
                    title="Total AI Campaigns"
                    value={totalCampaigns}
                    subtitle={`${activeCampaigns} currently active`}
                    icon={Cpu}
                    color="linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))"
                />
                <StatCard
                    title="Merchant Network Growth"
                    value="+12.4%"
                    subtitle="Compared to last month"
                    icon={TrendingUp}
                    color="linear-gradient(135deg, var(--accent-purple), #ec4899)"
                />
                <StatCard
                    title="Liquidity Injected"
                    value={`$${totalBudgetInjected.toLocaleString()}`}
                    subtitle={`$${totalBudgetSpent.toLocaleString()} successfully deployed to consumers`}
                    icon={Landmark}
                    color="linear-gradient(135deg, #f59e0b, #ef4444)"
                />
            </div>

            <div style={{ marginTop: '40px' }} className="glass-card">
                <div style={{ padding: '24px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: 0 }}>Active Merchant Campaigns</h3>
                </div>
                <div style={{ padding: '24px', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                <th style={{ paddingBottom: '16px' }}>Campaign Name</th>
                                <th style={{ paddingBottom: '16px' }}>Status</th>
                                <th style={{ paddingBottom: '16px' }}>Budget Limit</th>
                                <th style={{ paddingBottom: '16px' }}>Utilization</th>
                            </tr>
                        </thead>
                        <tbody>
                            {campaigns.map((c, i) => {
                                const utilization = c.budget_limit > 0 ? ((c.budget_limit - c.remaining_budget) / c.budget_limit) * 100 : 0;
                                return (
                                    <tr key={i} style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                                        <td style={{ padding: '16px 0', fontWeight: '500' }}>{c.campaign_name}</td>
                                        <td style={{ padding: '16px 0' }}>
                                            <span style={{
                                                background: c.status === 'ACTIVE' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                                                color: c.status === 'ACTIVE' ? '#16a34a' : '#475569',
                                                padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold'
                                            }}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 0' }}>${c.budget_limit}</td>
                                        <td style={{ padding: '16px 0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '100px', height: '6px', background: 'rgba(0,0,0,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                                    <div style={{ width: `${utilization}%`, height: '100%', background: 'var(--accent-blue)' }}></div>
                                                </div>
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{utilization.toFixed(0)}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                    {campaigns.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No campaigns registered in the system yet.</p>}
                </div>
            </div>
        </div>
    );
}

