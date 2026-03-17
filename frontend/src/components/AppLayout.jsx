import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Building2, LayoutDashboard, Sparkles, UserCircle2, Landmark } from 'lucide-react';

/**
 * Reusable layout wrapper demonstrating glassmorphism sidebars and main content area
 */
export function AppLayout({ activePersona }) {
    const navigate = useNavigate();
    const location = useLocation();

    // Define navigation items based on the active persona
    const merchantNav = [
        { id: '/merchant/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: '/merchant/campaigns', label: 'AI Campaigns', icon: Sparkles },
        { id: '/merchant/simulator', label: 'Simulator', icon: UserCircle2 },
        { id: '/merchant/onboarding', label: 'Settings', icon: Building2 }
    ];

    const bankNav = [
        { id: '/bank', label: 'Global Overview', icon: Landmark }
    ];

    const navItems = activePersona === 'merchant' ? merchantNav : bankNav;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
            {/* Sidebar */}
            <nav className="glass-panel" style={{
                width: '260px',
                padding: '32px 20px',
                margin: '16px',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 'var(--radius-lg)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
                    <div style={{
                        width: '40px', height: '40px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 'bold', fontSize: '1.2rem'
                    }}>
                        QG
                    </div>
                    <h2 style={{ fontSize: '1.4rem', margin: 0 }}>
                        {activePersona === 'bank' ? 'CodeMind Bank' : 'QuickGrab'}
                    </h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.id;
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                                style={{
                                    justifyContent: 'flex-start',
                                    padding: '12px 16px',
                                    border: isActive ? 'none' : '1px solid transparent',
                                    display: 'flex',
                                    gap: '12px',
                                    alignItems: 'center'
                                }}
                                onClick={() => navigate(item.id)}
                            >
                                <Icon size={18} />
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Persona Switcher
                    </p>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.8rem' }} onClick={() => navigate('/merchant')}>Merchant</button>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.8rem' }} onClick={() => navigate('/customer')}>Retail</button>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.8rem' }} onClick={() => navigate('/bank')}>Bank</button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
                <Outlet />
            </main>
        </div>
    );
}
