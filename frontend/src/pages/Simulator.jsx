import React, { useState } from 'react';
import { fetchApi } from '../api/client';
import { Zap, ShoppingBag } from 'lucide-react';

export function Simulator() {
    const [customerId, setCustomerId] = useState('cust_test_1');
    const [transactionSummary, setTransactionSummary] = useState('Frequent coffee shop visits, prefers lattes and pastries on weekend mornings.');
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSimulate = async () => {
        try {
            setLoading(true);
            // 1. Embed the customer profile
            await fetchApi('/customers/embed', {
                method: 'POST',
                body: JSON.stringify({
                    customer_id: customerId,
                    transaction_summary: transactionSummary
                })
            });

            // 2. Fetch personalized offers matching the embedding
            const res = await fetchApi('/customers/offers/personalized', {
                method: 'POST',
                body: JSON.stringify({
                    customer_id: customerId,
                    limit: 3
                })
            });

            setOffers(res.offers || []);
        } catch (err) {
            alert("Simulation failed: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Vector Matching Simulator</h1>
                <p>Input a theoretical customer profile to see how LanceDB matches them to active campaigns.</p>
            </div>

            <div className="grid-2">
                {/* Left Col: Customer Config */}
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h3 style={{ marginBottom: '24px' }}>Simulated Customer Persona</h3>

                    <div className="input-group">
                        <label className="input-label">Customer ID</label>
                        <input type="text" className="input-field" value={customerId} onChange={e => setCustomerId(e.target.value)} />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Transaction Summary Text</label>
                        <textarea className="input-field" style={{ minHeight: '120px' }} value={transactionSummary} onChange={e => setTransactionSummary(e.target.value)}
                            placeholder="Describe their buying habits. The system will embed this text to match against campaign descriptions..."></textarea>
                    </div>

                    <button className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }} onClick={handleSimulate} disabled={loading}>
                        <Zap size={18} /> {loading ? 'Running AI Engine...' : 'Run Vector Similarity Search'}
                    </button>
                </div>

                {/* Right Col: Results */}
                <div className="glass-card" style={{ padding: '32px', background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(240,249,255,0.9))' }}>
                    <h3 style={{ marginBottom: '24px' }}>Personalized Offers (Top 3)</h3>

                    {offers.length === 0 ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            Run the simulator to see AI-matched recommendations...
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {offers.map((offer, idx) => (
                                <div key={idx} className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '8px',
                                        background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
                                    }}>
                                        <ShoppingBag size={20} />
                                    </div>
                                    <div>
                                        <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{offer.campaign_name}</h4>
                                        <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>{offer.description}</p>
                                        <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', fontWeight: '600' }}>
                                            <span style={{ color: 'var(--accent-purple)' }}>Match Score: {(offer.similarity_score * 100).toFixed(1)}%</span>
                                            {offer.remaining_budget && <span style={{ color: 'var(--text-muted)' }}>Budget Left: ${offer.remaining_budget}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
