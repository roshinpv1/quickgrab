import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { CampaignCreator } from './pages/CampaignCreator';
import { Simulator } from './pages/Simulator';
import { MerchantOnboarding } from './pages/MerchantOnboarding';
import { CustomerApp } from './pages/CustomerApp';
import { CustomerPreferences } from './pages/CustomerPreferences';
import { BankAdmin } from './pages/BankAdmin';
import { fetchApi } from './api/client';

function App() {
  const [merchantId, setMerchantId] = useState(null);

  // Auto-setup a mock merchant on first load for the POC if not onboarded
  useEffect(() => {
    const setupMockMerchant = async () => {
      try {
        const res = await fetchApi('/merchants/', {
          method: 'POST',
          body: JSON.stringify({
            business_name: 'Starlight Local Cafe',
            mcc_code: '5812'
          })
        });
        setMerchantId(res.merchant_id);
      } catch (err) {
        console.error("Failed to setup mock merchant", err);
      }
    };
    setupMockMerchant();
  }, []);

  if (!merchantId) {
    return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Initializing POC Environment...</div>;
  }

  return (
    <Routes>
      {/* Root redirect to merchant for simplicity, or we could have a persona selector */}
      <Route path="/" element={<Navigate to="/merchant/dashboard" replace />} />

      {/* Merchant Persona Routes */}
      <Route path="/merchant" element={<AppLayout activePersona="merchant" />}>
        <Route path="onboarding" element={<MerchantOnboarding setMerchantId={setMerchantId} />} />
        <Route path="dashboard" element={<Dashboard merchantId={merchantId} />} />
        <Route path="campaigns" element={<CampaignCreator merchantId={merchantId} />} />
        <Route path="simulator" element={<Simulator />} />
      </Route>

      {/* Customer Persona Routes */}
      <Route path="/customer" element={<CustomerApp />} />
      <Route path="/customer/preferences" element={<CustomerPreferences />} />

      {/* Bank Admin Persona Route */}
      <Route path="/bank" element={<AppLayout activePersona="bank" />}>
        <Route index element={<BankAdmin />} />
      </Route>
    </Routes>
  );
}

export default App;
