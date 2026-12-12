import React from 'react';
import { Trash2, X } from 'lucide-react';
import { clearActionLogs } from '../store/middleware/loggerMiddleware';

export default function MiddlewarePanel({ isOpen, onClose, logs }) {
  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Redux Middleware Log</h3>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Live action monitor (`loggerMiddleware` + `persistenceMiddleware`)
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={clearActionLogs}
            >
              <Trash2 size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={onClose}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {logs.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#94a3b8', padding: '24px 0', fontSize: '0.88rem' }}>
            Dispatch actions to see middleware telemetry.
          </div>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              style={{
                background: '#131c2e',
                border: '1px solid #1e293b',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '0.82rem',
              }}
            >
              <div style={{ fontWeight: 700, color: '#818cf8', wordBreak: 'break-all' }}>
                {entry.type}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', marginTop: '4px', fontSize: '0.76rem' }}>
                <span>{entry.timestamp} • {entry.durationMs}ms</span>
                <span>Students: {entry.studentCount} • Records: {entry.recordCount}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
