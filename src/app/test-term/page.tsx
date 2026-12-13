// NEW IMPLEMENTATION START
"use client";

import { useVendorContext } from "@/contexts/VendorContext";
import { useVendorTerm } from "@/hooks/useVendorTerm";
import { useTranslation } from "react-i18next";
import React from "react";

export default function TestTermPage() {
  const { vendorType, setVendorType } = useVendorContext();
  const { term } = useVendorTerm();
  const { i18n } = useTranslation();

  const vendorTypes = ['Retail', 'Hotel', 'Buffet', 'Event', 'Movies'] as const;

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', color: 'black', background: 'white', minHeight: '100vh' }}>
      <h1>Terminology Verification Page</h1>
      
      <section style={{ marginBottom: '2rem', border: '1px solid #ccc', padding: '1rem', borderRadius: '8px' }}>
        <h2>Controls</h2>
        <div style={{ marginBottom: '1rem' }}>
          <strong>Current Vendor Type:</strong> {vendorType}
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '10px' }}>
            {vendorTypes.map(type => (
              <button 
                key={type} 
                onClick={() => setVendorType(type as any)}
                style={{
                  padding: '8px 16px',
                  background: vendorType === type ? '#1891ED' : '#eee',
                  color: vendorType === type ? 'white' : 'black',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <strong>Current Language:</strong> {i18n.language}
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '10px' }}>
            <button onClick={() => i18n.changeLanguage('en')} style={{ padding: '8px 16px' }}>English</button>
            <button onClick={() => i18n.changeLanguage('hi')} style={{ padding: '8px 16px' }}>Hindi</button>
          </div>
        </div>
      </section>

      <section style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '8px' }}>
        <h2>Dynamic Terms</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #eee' }}>
              <th style={{ padding: '8px' }}>Key</th>
              <th style={{ padding: '8px' }}>Resolved Term</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '8px' }}><code>core.item</code></td>
              <td style={{ padding: '8px', fontWeight: 'bold' }}>{term('core.item')}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px' }}><code>core.item_plural</code></td>
              <td style={{ padding: '8px', fontWeight: 'bold' }}>{term('core.item_plural')}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px' }}><code>core.order</code></td>
              <td style={{ padding: '8px', fontWeight: 'bold' }}>{term('core.order')}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px' }}><code>core.order_plural</code></td>
              <td style={{ padding: '8px', fontWeight: 'bold' }}>{term('core.order_plural')}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px' }}><code>core.order_action_create</code></td>
              <td style={{ padding: '8px', fontWeight: 'bold' }}>{term('core.order_action_create')}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section style={{ marginTop: '2rem', border: '1px solid #ccc', padding: '1rem', borderRadius: '8px' }}>
        <h2>CTA & Lead Capture (Requirement Check)</h2>
        <p><strong>CTA Upgrade Title:</strong> {term('ui.cta_upgrade')}</p>
        <p><strong>Lead Capture Title:</strong> {term('ui.lead_capture.title')}</p>
        <p><strong>Lead Capture Button:</strong> {term('ui.lead_capture.button')}</p>
      </section>
    </div>
  );
}
// NEW IMPLEMENTATION END
