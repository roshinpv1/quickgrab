import React, { useState } from 'react';
import { fetchApi } from '../api/client';
import { Sparkles, Save, Target, Clock, Repeat, ShoppingBag, CreditCard, Zap } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CampaignCreator({ merchantId }) {
    const [activeTab, setActiveTab] = useState('offer');

    const [formData, setFormData] = useState({
        campaign_name: '',
        discount_type: 'PERCENTAGE',
        discount_value: 10,
        max_discount_per_txn: 5,
        budget_limit: 500,
        eligible_payment_methods: 'ALL',
        description: '',
        // Phase 4: Dynamic Targeting
        channel: 'Omnichannel',
        target_time_of_day: 'All Day',
        target_days_of_week: 'All',
        is_recurring: false,
        recurrence_pattern: null,
        product_category: '',
        min_transaction_amount: 0,
    });

    const [selectedDays, setSelectedDays] = useState([]);
    const [aiContext, setAiContext] = useState({
        target_audience: 'Local neighborhood customers',
        campaign_goal: 'Drive repeat visits and increase basket size',
        tone: 'Playful & Energetic',
        creative_angle: 'Story-driven & Relatable',
    });

    const [aiOutput, setAiOutput] = useState(null);
    const [loadingAi, setLoadingAi] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const toggleDay = (day) => {
        const next = selectedDays.includes(day)
            ? selectedDays.filter(d => d !== day)
            : [...selectedDays, day];
        setSelectedDays(next);
        setFormData(prev => ({ ...prev, target_days_of_week: next.length === 0 ? 'All' : next.join(',') }));
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleGenerateCopy = async () => {
        try {
            setLoadingAi(true);
            setErrorMsg('');
            setAiOutput(null);
            const channelHint = formData.channel !== 'Omnichannel' ? `(${formData.channel} campaign)` : '';
            const timeHint = formData.target_time_of_day !== 'All Day' ? `targeting ${formData.target_time_of_day}` : '';
            const recurHint = formData.is_recurring ? `This is a ${formData.recurrence_pattern || 'recurring'} campaign.` : '';
            const res = await fetchApi('/campaigns/generate-copy', {
                method: 'POST',
                body: JSON.stringify({
                    merchant_name: 'Our Business',
                    discount_details: `${formData.discount_value}${formData.discount_type === 'PERCENTAGE' ? '%' : '$'} off${formData.min_transaction_amount > 0 ? `, on orders over $${formData.min_transaction_amount}` : ''}`,
                    target_audience: aiContext.target_audience,
                    campaign_goal: `${aiContext.campaign_goal} ${channelHint} ${timeHint} ${recurHint}`.trim(),
                    tone: aiContext.tone,
                    creative_angle: aiContext.creative_angle,
                }),
            });
            setAiOutput(res);
            setFormData(prev => ({
                ...prev,
                campaign_name: res.headline,
                description: `${res.description}\n\n📲 ${res.push_message}\n\n👉 ${res.cta}`,
            }));
        } catch (err) {
            setErrorMsg('AI generation failed: ' + err.message);
        } finally {
            setLoadingAi(false);
        }
    };

    const handleSave = async () => {
        if (!merchantId) { setErrorMsg('No merchant session found. Please onboard first.'); return; }
        try {
            setLoadingSave(true);
            setErrorMsg('');
            const start = new Date();
            const end = new Date();
            end.setDate(end.getDate() + 30);

            await fetchApi('/campaigns/', {
                method: 'POST',
                body: JSON.stringify({
                    ...formData,
                    merchant_id: merchantId,
                    start_date: start.toISOString(),
                    end_date: end.toISOString(),
                }),
            });
            setSuccessMsg('🚀 Campaign deployed and embedded into the vector network!');
            setTimeout(() => setSuccessMsg(''), 4000);
        } catch (err) {
            setErrorMsg('Save failed: ' + err.message);
        } finally {
            setLoadingSave(false);
        }
    };

    const tabs = [
        { id: 'offer', label: 'Offer & Budget', icon: <ShoppingBag size={14} /> },
        { id: 'targeting', label: 'Audience & Channel', icon: <Target size={14} /> },
        { id: 'schedule', label: 'Schedule', icon: <Clock size={14} /> },
        { id: 'ai', label: 'AI Copilot', icon: <Sparkles size={14} /> },
    ];

    return (
        <div>
            <div className="page-header flex-between">
                <div>
                    <h1>AI Campaign Creator</h1>
                    <p>Design hyper-targeted, AI-powered campaigns with rich contextual metadata.</p>
                </div>
                <button className="btn btn-primary" onClick={handleSave} disabled={loadingSave || !formData.campaign_name}>
                    <Save size={16} /> {loadingSave ? 'Launching...' : 'Launch Campaign'}
                </button>
            </div>

            {successMsg && <div style={{ padding: '14px 20px', background: 'linear-gradient(90deg,#06b6d4,#8b5cf6)', color: 'white', borderRadius: '12px', marginBottom: '20px', fontWeight: 600 }}>{successMsg}</div>}
            {errorMsg && <div style={{ padding: '14px 20px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '12px', marginBottom: '20px' }}>{errorMsg}</div>}

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '24px', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(100,116,139,0.15)', borderRadius: '14px', padding: '6px' }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
                            background: activeTab === t.id ? 'linear-gradient(135deg, #06b6d4, #8b5cf6)' : 'transparent',
                            color: activeTab === t.id ? 'white' : 'var(--text-secondary)',
                        }}>
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* === TAB: OFFER & BUDGET === */}
            {activeTab === 'offer' && (
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 style={{ marginBottom: '24px' }}>💰 Offer Configuration</h3>
                    <div className="grid-2" style={{ gap: '20px' }}>
                        <div className="input-group" style={{ gridColumn: '1/-1' }}>
                            <label className="input-label">Campaign Headline / Name</label>
                            <input type="text" className="input-field" style={{ fontSize: '1.1rem', fontWeight: 700 }}
                                value={formData.campaign_name} placeholder="e.g., Your AI-generated headline appears here..."
                                onChange={e => handleChange('campaign_name', e.target.value)} />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Discount Type</label>
                            <select className="input-field" value={formData.discount_type} onChange={e => handleChange('discount_type', e.target.value)}>
                                <option value="PERCENTAGE">Percentage (%)</option>
                                <option value="FIXED">Fixed Amount ($)</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Discount Value</label>
                            <input type="number" className="input-field" value={formData.discount_value}
                                onChange={e => handleChange('discount_value', parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Max Discount per Transaction ($)</label>
                            <input type="number" className="input-field" value={formData.max_discount_per_txn}
                                onChange={e => handleChange('max_discount_per_txn', parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Total Campaign Budget ($)</label>
                            <input type="number" className="input-field" value={formData.budget_limit}
                                onChange={e => handleChange('budget_limit', parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Min. Transaction to Qualify ($)</label>
                            <input type="number" className="input-field" value={formData.min_transaction_amount}
                                onChange={e => handleChange('min_transaction_amount', parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Eligible Payment Methods</label>
                            <select className="input-field" value={formData.eligible_payment_methods} onChange={e => handleChange('eligible_payment_methods', e.target.value)}>
                                <option value="ALL">All Methods</option>
                                <option value="CREDIT">Credit Card only</option>
                                <option value="DEBIT">Debit Card only</option>
                                <option value="CREDIT,DEBIT">Credit & Debit</option>
                            </select>
                        </div>
                        <div className="input-group" style={{ gridColumn: '1/-1' }}>
                            <label className="input-label">Marketing Description (AI will populate this)</label>
                            <textarea className="input-field" style={{ minHeight: '140px' }} value={formData.description}
                                onChange={e => handleChange('description', e.target.value)}
                                placeholder="Use the AI Copilot tab to generate compelling copy, or write your own..." />
                        </div>
                    </div>
                </div>
            )}

            {/* === TAB: AUDIENCE & CHANNEL === */}
            {activeTab === 'targeting' && (
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 style={{ marginBottom: '24px' }}>🎯 Audience & Channel Targeting</h3>
                    <div className="grid-2" style={{ gap: '20px' }}>
                        <div className="input-group">
                            <label className="input-label">Campaign Channel</label>
                            <select className="input-field" value={formData.channel} onChange={e => handleChange('channel', e.target.value)}>
                                <option value="Omnichannel">Omnichannel (Online & In-Store)</option>
                                <option value="Online">Online Only</option>
                                <option value="In-Store">In-Store Only</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Product / Service Category</label>
                            <input type="text" className="input-field" value={formData.product_category}
                                placeholder="e.g. Coffee, Apparel, Electronics, Food & Beverage"
                                onChange={e => handleChange('product_category', e.target.value)} />
                        </div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '24px', fontStyle: 'italic' }}>
                        💡 These targeting attributes are embedded into the vector database so the AI can match this campaign to the right customers based on their preferences and context.
                    </p>
                </div>
            )}

            {/* === TAB: SCHEDULE === */}
            {activeTab === 'schedule' && (
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 style={{ marginBottom: '24px' }}>🗓️ Schedule & Recurrence</h3>
                    <div className="grid-2" style={{ gap: '20px' }}>
                        <div className="input-group">
                            <label className="input-label">Best Time of Day</label>
                            <select className="input-field" value={formData.target_time_of_day} onChange={e => handleChange('target_time_of_day', e.target.value)}>
                                <option value="All Day">All Day</option>
                                <option value="Morning">Morning (6am – 12pm)</option>
                                <option value="Afternoon">Afternoon (12pm – 5pm)</option>
                                <option value="Evening">Evening (5pm – 10pm)</option>
                                <option value="Night">Night (10pm – 6am)</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Recurrence Pattern</label>
                            <select className="input-field" value={formData.recurrence_pattern || ''}
                                onChange={e => handleChange('recurrence_pattern', e.target.value || null)}
                                disabled={!formData.is_recurring}>
                                <option value="">None (one-time)</option>
                                <option value="Daily">Daily</option>
                                <option value="Weekly">Weekly</option>
                                <option value="Bi-Weekly">Bi-Weekly</option>
                                <option value="Monthly">Monthly</option>
                            </select>
                        </div>

                        <div className="input-group" style={{ gridColumn: '1/-1' }}>
                            <label className="input-label">Target Days of Week</label>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                                {DAYS.map(day => (
                                    <button key={day} onClick={() => toggleDay(day)}
                                        style={{
                                            padding: '8px 16px', borderRadius: '20px', border: '1.5px solid',
                                            borderColor: selectedDays.includes(day) ? '#06b6d4' : 'rgba(100,116,139,0.25)',
                                            background: selectedDays.includes(day) ? 'linear-gradient(135deg,#06b6d4,#8b5cf6)' : 'transparent',
                                            color: selectedDays.includes(day) ? 'white' : 'var(--text-secondary)',
                                            cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
                                        }}>
                                        {day}
                                    </button>
                                ))}
                                {selectedDays.length > 0 && (
                                    <button onClick={() => { setSelectedDays([]); handleChange('target_days_of_week', 'All'); }}
                                        style={{ padding: '8px 16px', borderRadius: '20px', border: '1.5px solid #f87171', background: 'transparent', color: '#f87171', cursor: 'pointer', fontSize: '0.85rem' }}>
                                        Clear
                                    </button>
                                )}
                            </div>
                            {selectedDays.length === 0 && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>No selection = All days</p>}
                        </div>

                        <div className="input-group" style={{ gridColumn: '1/-1' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                                <div onClick={() => handleChange('is_recurring', !formData.is_recurring)}
                                    style={{
                                        width: '44px', height: '24px', borderRadius: '12px', transition: 'background 0.2s',
                                        background: formData.is_recurring ? 'linear-gradient(135deg,#06b6d4,#8b5cf6)' : 'rgba(100,116,139,0.3)',
                                        position: 'relative', cursor: 'pointer',
                                    }}>
                                    <div style={{
                                        width: '18px', height: '18px', borderRadius: '50%', background: 'white',
                                        position: 'absolute', top: '3px', transition: 'left 0.2s',
                                        left: formData.is_recurring ? '23px' : '3px', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                                    }} />
                                </div>
                                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                    <Repeat size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                                    Recurring Campaign
                                </span>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Automatically re-activate on the selected schedule</span>
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {/* === TAB: AI COPILOT === */}
            {activeTab === 'ai' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                    <div className="glass-card" style={{ padding: '28px' }}>
                        <h3 style={{ marginBottom: '20px' }}>
                            <Sparkles size={18} style={{ display: 'inline', marginRight: '8px', color: '#8b5cf6', verticalAlign: 'middle' }} />
                            Copilot Instructions
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="input-group">
                                <label className="input-label">Target Audience</label>
                                <input type="text" className="input-field" value={aiContext.target_audience}
                                    onChange={e => setAiContext(p => ({ ...p, target_audience: e.target.value }))} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Campaign Goal</label>
                                <input type="text" className="input-field" value={aiContext.campaign_goal}
                                    onChange={e => setAiContext(p => ({ ...p, campaign_goal: e.target.value }))} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Tone of Voice</label>
                                <select className="input-field" value={aiContext.tone} onChange={e => setAiContext(p => ({ ...p, tone: e.target.value }))}>
                                    <option>Playful & Energetic</option>
                                    <option>Professional & Trustworthy</option>
                                    <option>Humorous & Witty</option>
                                    <option>Urgent & Exciting</option>
                                    <option>Warm & Community-focused</option>
                                    <option>Luxury & Exclusive</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Creative Angle</label>
                                <select className="input-field" value={aiContext.creative_angle} onChange={e => setAiContext(p => ({ ...p, creative_angle: e.target.value }))}>
                                    <option>Story-driven & Relatable</option>
                                    <option>FOMO (Fear of Missing Out)</option>
                                    <option>Social Proof & Community</option>
                                    <option>Problem-Solution</option>
                                    <option>Before & After Transformation</option>
                                    <option>Seasonal & Timely</option>
                                </select>
                            </div>
                            <button className="btn btn-sparkle" style={{ marginTop: '8px' }} onClick={handleGenerateCopy} disabled={loadingAi}>
                                <Sparkles size={16} /> {loadingAi ? '✨ Generating...' : 'Generate Campaign Copy'}
                            </button>
                        </div>
                    </div>

                    <div className="glass-card" style={{ padding: '28px', background: 'linear-gradient(135deg,rgba(255,255,255,0.95),rgba(240,249,255,0.9))' }}>
                        <h3 style={{ marginBottom: '20px' }}>
                            <Zap size={18} style={{ display: 'inline', marginRight: '8px', color: '#06b6d4', verticalAlign: 'middle' }} />
                            Generated Output
                        </h3>
                        {!aiOutput && !loadingAi && (
                            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
                                <Sparkles size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                                <p>Hit "Generate Campaign Copy" to produce AI-crafted, context-aware marketing content.</p>
                            </div>
                        )}
                        {loadingAi && (
                            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
                                <div style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', display: 'inline-block' }}>✨</div>
                                <p style={{ marginTop: '12px' }}>The AI is crafting your campaign...</p>
                            </div>
                        )}
                        {aiOutput && !loadingAi && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {[
                                    { label: '🏷️ Headline', value: aiOutput.headline, bold: true },
                                    { label: '📝 Description', value: aiOutput.description },
                                    { label: '📲 Push Notification', value: aiOutput.push_message },
                                    { label: '👉 Call to Action', value: aiOutput.cta, bold: true },
                                ].map(({ label, value, bold }) => (
                                    <div key={label} style={{ padding: '14px', background: 'rgba(255,255,255,0.8)', borderRadius: '10px', border: '1px solid rgba(100,116,139,0.1)' }}>
                                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{label}</div>
                                        <div style={{ fontWeight: bold ? 700 : 400, color: 'var(--text-primary)', lineHeight: 1.5 }}>{value}</div>
                                    </div>
                                ))}
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>✅ This copy has been applied to your campaign. Click "Launch Campaign" to deploy!</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
