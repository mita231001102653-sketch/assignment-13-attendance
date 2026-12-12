import React, { useEffect, useState } from 'react';
import { Activity, BarChart3, CalendarCheck, Users } from 'lucide-react';
import AttendanceSessionView from './components/AttendanceSessionView';
import StudentDirectoryView from './components/StudentDirectoryView';
import ReportsAnalyticsView from './components/ReportsAnalyticsView';
import MiddlewarePanel from './components/MiddlewarePanel';
import {
  getActionLogs,
  subscribeActionLogs,
} from './store/middleware/loggerMiddleware';

export default function App() {
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'students' | 'reports'
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logs, setLogs] = useState(() => getActionLogs());

  useEffect(() => {
    return subscribeActionLogs(setLogs);
  }, []);

  return (
    <div className="app-container">
      <header className="topbar">
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#818cf8' }}>
            AttendPulse — Student Attendance System
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
            Assignment 13 • Redux Toolkit (`configureStore`, multiple slices, `createAsyncThunk`, memoized selectors & persistence)
          </p>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <CalendarCheck size={16} />
            Mark Attendance
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            <Users size={16} />
            Students
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <BarChart3 size={16} />
            Reports & Charts
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setDrawerOpen(true)}
          >
            <Activity size={16} />
            Middleware ({logs.length})
          </button>
        </div>
      </header>

      {activeTab === 'attendance' && <AttendanceSessionView />}
      {activeTab === 'students' && <StudentDirectoryView />}
      {activeTab === 'reports' && <ReportsAnalyticsView />}

      <MiddlewarePanel
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        logs={logs}
      />
    </div>
  );
}
