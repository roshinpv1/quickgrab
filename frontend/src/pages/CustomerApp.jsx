import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import {
    Sparkles, ShoppingBag, MapPin, Search, ArrowRight, Settings2, Navigation,
    Coffee, Laptop, UtensilsCrossed, Dumbbell, Gamepad2, Apple, Zap, Tag,
    Clock, Store, Wifi, X, CheckCircle2, PartyPopper, Gift, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_META = {
    'Coffee': { icon: Coffee, gradient: 'linear-gradient(135deg, #92400e, #b45309)', bgTint: 'rgba(146,64,14,0.06)' },
    'Electronics': { icon: Laptop, gradient: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', bgTint: 'rgba(59,130,246,0.06)' },
    'Restaurants': { icon: UtensilsCrossed, gradient: 'linear-gradient(135deg, #dc2626, #ef4444)', bgTint: 'rgba(220,38,38,0.06)' },
    'Health & Fitness': { icon: Dumbbell, gradient: 'linear-gradient(135deg, #0891b2, #06b6d4)', bgTint: 'rgba(8,145,178,0.06)' },
    'Entertainment': { icon: Gamepad2, gradient: 'linear-gradient(135deg, #be185d, #e11d48)', bgTint: 'rgba(225,29,72,0.06)' },
    'Groceries': { icon: Apple, gradient: 'linear-gradient(135deg, #15803d, #22c55e)', bgTint: 'rgba(34,197,94,0.06)' },
    'Apparel': { icon: ShoppingBag, gradient: 'linear-gradient(135deg, #7c3aed, #8b5cf6)', bgTint: 'rgba(139,92,246,0.06)' },
    'General': { icon: Zap, gradient: 'linear-gradient(135deg, #ca8a04, #eab308)', bgTint: 'rgba(234,179,8,0.06)' },
};

function getCategoryMeta(category) {
    return CATEGORY_META[category] || CATEGORY_META['General'];
}

/* ─── Claim Bottom Sheet ──────────────────────────────── */
function ClaimModal({ offer, onClose, customerId }) {
    const [step, setStep] = useState('confirm'); // confirm | processing | success | error
    const [claimResult, setClaimResult] = useState(null);
    const [amount, setAmount] = useState('500');
    const catMeta = getCategoryMeta(offer.product_category);
    const CatIcon = catMeta.icon;

    const handleClaim = async () => {
        setStep('processing');
        try {
            const res = await fetchApi('/customers/offers/claim', {
                method: 'POST',
                body: JSON.stringify({
                    customer_id: customerId,
                    campaign_id: offer.campaign_id,
                    amount: parseFloat(amount) || 500,
                    payment_method: 'ALL',
                }),
            });
            setClaimResult(res);
            setStep(res.success ? 'success' : 'error');
        } catch (err) {
            setClaimResult({ success: false, message: 'Network error. Please try again.' });
            setStep('error');
        }
    };

    return (
        <div style={{
            position: 'absolute', inset: 0, zIndex: 100,
            display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        }}>
            {/* Backdrop */}
            <div onClick={step !== 'processing' ? onClose : undefined} style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)',
                animation: 'fadeIn 0.2s ease',
            }} />

            {/* Sheet */}
            <div style={{
                position: 'relative', background: '#fff',
                borderRadius: '28px 28px 0 0',
                padding: '24px 24px 32px',
                animation: 'slideUp 0.3s ease',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.12)',
            }}>
                {/* Handle */}
                <div style={{
                    width: '36px', height: '4px', borderRadius: '2px',
                    background: '#e2e8f0', margin: '0 auto 20px',
                }} />

                {/* ── Confirm Step ── */}
                {step === 'confirm' && (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
                            <div style={{
                                width: '52px', height: '52px', borderRadius: '16px',
                                background: catMeta.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            }}>
                                <CatIcon size={24} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>{offer.campaign_name}</h3>
                                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                                    {offer.discount_type === 'PERCENTAGE' ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF`}
                                    {offer.distance_km != null && ` · ${offer.distance_km < 1 ? Math.round(offer.distance_km * 1000) + 'm' : offer.distance_km + ' km'} away`}
                                </p>
                            </div>
                            <button onClick={onClose} style={{
                                background: 'rgba(0,0,0,0.05)', border: 'none', borderRadius: '50%',
                                width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', color: '#94a3b8',
                            }}>
                                <X size={18} />
                            </button>
                        </div>

                        <p style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 18px' }}>
                            {offer.description}
                        </p>

                        {/* Amount input */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', marginBottom: '6px', display: 'block' }}>
                                Purchase Amount (₹)
                            </label>
                            <input
                                type="number"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                className="input-field"
                                style={{
                                    fontSize: '1.2rem', fontWeight: '700', textAlign: 'center',
                                    borderRadius: '14px', padding: '14px',
                                }}
                            />
                            <div style={{ fontSize: '0.72rem', color: '#94a3b8', textAlign: 'center', marginTop: '6px' }}>
                                You'll save{' '}
                                <strong style={{ color: '#059669' }}>
                                    {offer.discount_type === 'PERCENTAGE'
                                        ? `₹${((parseFloat(amount) || 0) * offer.discount_value / 100).toFixed(0)}`
                                        : `₹${offer.discount_value}`
                                    }
                                </strong>
                                {' '}on this purchase
                            </div>
                        </div>

                        <button onClick={handleClaim} style={{
                            width: '100%', padding: '16px', borderRadius: '16px',
                            background: catMeta.gradient, color: '#fff',
                            fontSize: '0.95rem', fontWeight: '700', border: 'none',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                        }}>
                            <Gift size={20} /> Claim This Offer
                        </button>
                    </div>
                )}

                {/* ── Processing Step ── */}
                {step === 'processing' && (
                    <div style={{ textAlign: 'center', padding: '30px 0' }}>
                        <div style={{
                            width: '60px', height: '60px', margin: '0 auto 20px',
                            border: '3px solid #e2e8f0', borderTopColor: '#6366f1',
                            borderRadius: '50%', animation: 'spin 0.7s linear infinite',
                        }} />
                        <p style={{ fontSize: '1rem', fontWeight: '600', color: '#334155', margin: 0 }}>Processing your claim...</p>
                        <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '6px 0 0' }}>Creating transaction & reward</p>
                    </div>
                )}

                {/* ── Success Step ── */}
                {step === 'success' && claimResult && (
                    <div style={{ textAlign: 'center', padding: '10px 0' }}>
                        <div style={{
                            width: '80px', height: '80px', borderRadius: '40px',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
                            animation: 'scaleIn 0.4s ease',
                        }}>
                            <CheckCircle2 size={40} color="#fff" />
                        </div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '1.3rem', fontWeight: '800', color: '#0f172a' }}>
                            Offer Claimed!
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '0 0 20px' }}>
                            {claimResult.message}
                        </p>

                        {/* Savings card */}
                        <div style={{
                            background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,182,212,0.06))',
                            borderRadius: '18px', padding: '20px', marginBottom: '20px',
                            border: '1px solid rgba(16,185,129,0.15)',
                        }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: '600', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Your Savings
                            </div>
                            <div style={{
                                fontSize: '2.2rem', fontWeight: '900', color: '#059669',
                                lineHeight: 1,
                                animation: 'scaleIn 0.5s ease 0.2s both',
                            }}>
                                ₹{claimResult.discount_amount.toFixed(0)}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '6px' }}>
                                on {claimResult.campaign_name}
                            </div>
                        </div>

                        {/* Transaction details */}
                        <div style={{
                            display: 'flex', gap: '12px', marginBottom: '20px',
                        }}>
                            <div style={{
                                flex: 1, background: '#f8fafc', borderRadius: '12px', padding: '12px',
                                textAlign: 'center',
                            }}>
                                <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '2px' }}>Reward ID</div>
                                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#334155', fontFamily: 'monospace' }}>
                                    {claimResult.reward_id?.slice(0, 8)}…
                                </div>
                            </div>
                            <div style={{
                                flex: 1, background: '#f8fafc', borderRadius: '12px', padding: '12px',
                                textAlign: 'center',
                            }}>
                                <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '2px' }}>Txn ID</div>
                                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#334155', fontFamily: 'monospace' }}>
                                    {claimResult.transaction_id?.slice(0, 8)}…
                                </div>
                            </div>
                        </div>

                        <button onClick={onClose} style={{
                            width: '100%', padding: '14px', borderRadius: '16px',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: '#fff', fontSize: '0.92rem', fontWeight: '700', border: 'none',
                            cursor: 'pointer', boxShadow: '0 4px 16px rgba(16,185,129,0.25)',
                        }}>
                            Done
                        </button>
                    </div>
                )}

                {/* ── Error Step ── */}
                {step === 'error' && claimResult && (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{
                            width: '70px', height: '70px', borderRadius: '35px',
                            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                            margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(239,68,68,0.25)',
                        }}>
                            <AlertCircle size={36} color="#fff" />
                        </div>
                        <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: '700' }}>Claim Failed</h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 20px' }}>
                            {claimResult.message}
                        </p>
                        <button onClick={onClose} style={{
                            width: '100%', padding: '14px', borderRadius: '16px',
                            background: '#f1f5f9', color: '#334155', fontSize: '0.9rem', fontWeight: '600',
                            border: 'none', cursor: 'pointer',
                        }}>
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}


/* ─── Main Customer App ───────────────────────────────── */
export function CustomerApp() {
    const [customerId] = useState('cust_mobile_1');
    const [transactionSummary, setTransactionSummary] = useState('Enjoys artisan coffee, indie bookstores, and weekend farmers markets.');
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [view, setView] = useState('profile');
    const [customerPrefs, setCustomerPrefs] = useState(null);
    const [claimingOffer, setClaimingOffer] = useState(null); // offer being claimed
    const navigate = useNavigate();

    useEffect(() => {
        const loadPrefs = async () => {
            try {
                const res = await fetchApi(`/preferences/${customerId}`);
                setCustomerPrefs(res);
            } catch { /* no prefs */ }
        };
        loadPrefs();
    }, [customerId]);

    const fetchOffers = async () => {
        try {
            setLoading(true);
            await fetchApi('/customers/embed', {
                method: 'POST',
                body: JSON.stringify({ customer_id: customerId, summary_text: transactionSummary })
            });
            const body = { customer_id: customerId, payment_method: "ALL" };
            if (customerPrefs?.latitude != null) body.latitude = customerPrefs.latitude;
            if (customerPrefs?.longitude != null) body.longitude = customerPrefs.longitude;
            const res = await fetchApi('/customers/offers/personalized', {
                method: 'POST', body: JSON.stringify(body)
            });
            setOffers(res || []);
            setView('feed');
        } catch (err) {
            alert("Error finding deals: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const formatDistance = (km) => {
        if (km == null) return null;
        if (km < 1) return `${Math.round(km * 1000)}m away`;
        return `${km} km away`;
    };

    const getMatchColor = (score) => {
        if (score >= 0.7) return { bg: 'linear-gradient(135deg, #10b981, #059669)', text: '#fff' };
        if (score >= 0.5) return { bg: 'linear-gradient(135deg, #3b82f6, #6366f1)', text: '#fff' };
        return { bg: 'linear-gradient(135deg, #8b5cf6, #a78bfa)', text: '#fff' };
    };

    const OfferCard = ({ offer, index }) => {
        const catMeta = getCategoryMeta(offer.product_category);
        const CatIcon = catMeta.icon;
        const matchColor = getMatchColor(offer.score);
        const isNearby = offer.distance_km != null && offer.distance_km <= 3;
        const distText = formatDistance(offer.distance_km);

        return (
            <div style={{
                borderRadius: '24px', overflow: 'hidden', background: '#fff',
                boxShadow: offer.is_within_geofence
                    ? '0 4px 24px rgba(6,182,212,0.12), 0 1px 4px rgba(0,0,0,0.04)'
                    : '0 4px 20px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
                position: 'relative',
                animation: `fadeSlideUp 0.4s ease ${index * 0.08}s both`,
            }}>
                {/* Category color banner */}
                <div style={{ height: '6px', background: catMeta.gradient }} />

                <div style={{ padding: '18px 20px 20px' }}>
                    {/* Icon + Title + Score */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '14px' }}>
                        <div style={{
                            width: '48px', height: '48px', borderRadius: '14px',
                            background: catMeta.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', flexShrink: 0, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        }}>
                            <CatIcon size={22} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <h4 style={{
                                margin: 0, fontSize: '1.05rem', fontWeight: '700',
                                color: '#0f172a', lineHeight: 1.3,
                            }}>{offer.campaign_name}</h4>
                            <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                                {offer.product_category && (
                                    <span style={{
                                        fontSize: '0.65rem', padding: '2px 8px', borderRadius: '6px',
                                        background: catMeta.bgTint, color: '#64748b', fontWeight: '600',
                                    }}>{offer.product_category}</span>
                                )}
                                {offer.channel && offer.channel !== 'Omnichannel' && (
                                    <span style={{
                                        fontSize: '0.65rem', padding: '2px 8px', borderRadius: '6px',
                                        background: 'rgba(100,116,139,0.08)', color: '#64748b', fontWeight: '600',
                                        display: 'inline-flex', alignItems: 'center', gap: '3px',
                                    }}>
                                        {offer.channel === 'In-Store' ? <Store size={9} /> : <Wifi size={9} />}
                                        {offer.channel}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div style={{
                            background: matchColor.bg, color: matchColor.text,
                            padding: '6px 12px', borderRadius: '12px',
                            fontSize: '0.8rem', fontWeight: '800', flexShrink: 0,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            display: 'flex', alignItems: 'center', gap: '4px',
                        }}>
                            <Sparkles size={12} /> {(offer.score * 100).toFixed(0)}%
                        </div>
                    </div>

                    {/* Description */}
                    <p style={{
                        margin: '0 0 14px', fontSize: '0.82rem', color: '#64748b', lineHeight: '1.55',
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>{offer.description}</p>

                    {/* Distance + Discount row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                            {distText && (
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                                    padding: '5px 10px', borderRadius: '10px', fontSize: '0.72rem', fontWeight: '600',
                                    background: isNearby ? 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.08))' : 'rgba(245,158,11,0.08)',
                                    color: isNearby ? '#059669' : '#b45309',
                                }}>
                                    <MapPin size={11} strokeWidth={2.5} /> {distText}
                                </div>
                            )}
                            {offer.is_within_geofence === true && (
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '3px',
                                    padding: '5px 10px', borderRadius: '10px', fontSize: '0.72rem', fontWeight: '700',
                                    background: 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(59,130,246,0.08))',
                                    color: '#0284c7',
                                }}>
                                    <Navigation size={10} strokeWidth={2.5} /> In Your Zone
                                </div>
                            )}
                        </div>
                        <div style={{
                            background: catMeta.bgTint, padding: '5px 12px', borderRadius: '10px',
                            fontSize: '0.78rem', fontWeight: '800', color: '#0f172a',
                            display: 'flex', alignItems: 'center', gap: '4px',
                        }}>
                            <Tag size={12} />
                            {offer.discount_type === 'PERCENTAGE' ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF`}
                        </div>
                    </div>

                    {/* CTA Button — opens claim modal */}
                    <button onClick={() => setClaimingOffer(offer)} style={{
                        width: '100%', padding: '13px', borderRadius: '14px', border: 'none',
                        background: catMeta.gradient, color: '#fff',
                        fontSize: '0.88rem', fontWeight: '700', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    }}
                        onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
                        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        Claim This Offer <ArrowRight size={16} />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '20px', minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
            <style>{`
                @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes scaleIn { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
                @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; } 50% { transform: scale(1); opacity: 1; } 100% { transform: scale(0.8); opacity: 0.5; } }
            `}</style>

            <div style={{
                width: '400px', height: '800px', backgroundColor: '#ffffff',
                borderRadius: '40px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04), 0 0 0 10px #f1f5f9',
                display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative',
            }}>
                {/* Status Bar */}
                <div style={{ height: '30px', display: 'flex', justifyContent: 'space-between', padding: '0 20px', alignItems: 'center', fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}>
                    <span>9:41</span>
                    <span onClick={() => navigate('/merchant')} style={{ cursor: 'pointer', color: 'var(--accent-purple)' }}>Exit App</span>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 24px' }}>
                    {view === 'profile' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', paddingTop: '30px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                                <div style={{
                                    width: '72px', height: '72px', borderRadius: '36px',
                                    background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                                    margin: '0 auto 14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: 'white', boxShadow: '0 8px 24px rgba(6,182,212,0.3)',
                                }}>
                                    <Sparkles size={30} />
                                </div>
                                <h2 style={{ fontSize: '1.4rem', margin: 0, fontWeight: '700' }}>Discover Deals</h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '4px 0 0' }}>AI-matched just for you</p>
                            </div>

                            {customerPrefs && (
                                <div style={{
                                    padding: '14px 16px', borderRadius: '16px',
                                    background: 'linear-gradient(135deg, rgba(139,92,246,0.06), rgba(6,182,212,0.04))',
                                    border: '1px solid rgba(139,92,246,0.12)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '3px', background: '#10b981', animation: 'pulse-ring 2s infinite' }} />
                                            Preferences Active
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                                            {customerPrefs.preferred_categories ? customerPrefs.preferred_categories.split(',').length + ' categories' : 'No categories'}
                                            {customerPrefs.latitude ? ' · 📍 Location set' : ' · No location'}
                                        </div>
                                    </div>
                                    <button onClick={() => navigate('/customer/preferences')} style={{
                                        background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-blue))',
                                        border: 'none', borderRadius: '10px', padding: '7px 14px',
                                        fontSize: '0.72rem', color: '#fff', cursor: 'pointer', fontWeight: '600',
                                    }}>Edit</button>
                                </div>
                            )}

                            {!customerPrefs && (
                                <button className="btn" onClick={() => navigate('/customer/preferences')} style={{
                                    width: '100%', padding: '14px', borderRadius: '16px',
                                    background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(59,130,246,0.08))',
                                    border: '1.5px dashed rgba(139,92,246,0.3)', color: 'var(--accent-purple)',
                                    fontWeight: '600', fontSize: '0.88rem',
                                }}>
                                    <Settings2 size={18} style={{ marginRight: '8px' }} />
                                    Set Your Preferences & Location
                                </button>
                            )}

                            <div className="input-group" style={{ marginBottom: 0 }}>
                                <label className="input-label" style={{ fontSize: '0.82rem' }}>Your Unique Preferences</label>
                                <textarea className="input-field" value={transactionSummary} onChange={e => setTransactionSummary(e.target.value)}
                                    style={{ minHeight: '100px', fontSize: '0.88rem', borderRadius: '14px' }}
                                />
                            </div>

                            <button className="btn btn-primary" onClick={fetchOffers} disabled={loading}
                                style={{ width: '100%', padding: '16px', borderRadius: '16px', fontSize: '0.95rem', fontWeight: '700', boxShadow: '0 8px 24px rgba(59,130,246,0.3)' }}>
                                {loading ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                                        Finding Deals...
                                    </span>
                                ) : (
                                    <>Find My Offers <Search size={18} style={{ marginLeft: '6px' }} /></>
                                )}
                            </button>
                        </div>
                    )}

                    {view === 'feed' && (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '800' }}>For You</h2>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                        {offers.length} offer{offers.length !== 1 ? 's' : ''} · Ranked by relevance{customerPrefs?.latitude ? ' & distance' : ''}
                                    </p>
                                </div>
                                <button className="btn btn-secondary" style={{ padding: '7px 14px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600' }} onClick={() => setView('profile')}>
                                    Edit
                                </button>
                            </div>

                            {offers.filter(o => o.is_within_geofence).length > 0 && (
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '6px 14px', borderRadius: '20px', marginBottom: '18px',
                                    background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,182,212,0.06))',
                                    border: '1px solid rgba(16,185,129,0.15)',
                                    fontSize: '0.75rem', fontWeight: '700', color: '#059669',
                                }}>
                                    <MapPin size={13} strokeWidth={2.5} />
                                    {offers.filter(o => o.is_within_geofence).length} offers in your area
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {offers.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                                        <ShoppingBag size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                                        <p style={{ fontSize: '0.9rem', margin: 0 }}>No offers match your profile right now.</p>
                                    </div>
                                ) : (
                                    offers.map((offer, idx) => (
                                        <OfferCard key={idx} offer={offer} index={idx} />
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Nav */}
                <div style={{
                    height: '68px', borderTop: '1px solid #f1f5f9',
                    display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                    paddingBottom: '8px', background: '#fff',
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', cursor: 'pointer', color: 'var(--accent-blue)' }}
                        onClick={() => setView('profile')}>
                        <Sparkles size={20} />
                        <span style={{ fontSize: '10px', fontWeight: '700' }}>Deals</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', cursor: 'pointer', color: '#94a3b8' }}
                        onClick={() => navigate('/customer/preferences')}>
                        <Settings2 size={20} />
                        <span style={{ fontSize: '10px', fontWeight: '700' }}>Preferences</span>
                    </div>
                </div>

                {/* Claim Modal (overlays inside the phone frame) */}
                {claimingOffer && (
                    <ClaimModal
                        offer={claimingOffer}
                        customerId={customerId}
                        onClose={() => setClaimingOffer(null)}
                    />
                )}
            </div>
        </div>
    );
}
