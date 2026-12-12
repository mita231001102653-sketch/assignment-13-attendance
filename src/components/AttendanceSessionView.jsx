import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, CheckCircle2, Plus, Save } from 'lucide-react';
import {
  ATTENDANCE_STATUSES,
  addAttendanceStrict,
  addSubject,
  clearAttendanceFeedback,
  markAttendance,
  saveSessionAttendance,
  selectAllSubjects,
  selectAttendanceSaveError,
  selectAttendanceSaveStatus,
  selectLastSavedMessage,
} from '../features/attendance/attendanceSlice';
import {
  selectFilters,
  setSessionDate,
  setSessionSection,
  setSessionSemester,
  setSessionSubject,
} from '../features/filters/filtersSlice';
import {
  selectClassStudents,
  selectSessionRecordsMap,
  selectSessionSummary,
} from '../features/selectors/attendanceSelectors';

export default function AttendanceSessionView() {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const subjects = useSelector(selectAllSubjects);
  const classStudents = useSelector(selectClassStudents);
  const recordsMap = useSelector(selectSessionRecordsMap);
  const summary = useSelector(selectSessionSummary);
  const saveStatus = useSelector(selectAttendanceSaveStatus);
  const saveError = useSelector(selectAttendanceSaveError);
  const lastSavedMessage = useSelector(selectLastSavedMessage);

  const [newSubject, setNewSubject] = useState('');

  const handleMark = (student, statusCode) => {
    dispatch(clearAttendanceFeedback());
    dispatch(
      markAttendance({
        studentId: student.id,
        subject: filters.sessionSubject,
        date: filters.sessionDate,
        semester: student.semester,
        section: student.section,
        status: statusCode,
      })
    );
  };

  const handleSaveSession = () => {
    const entries = classStudents
      .map((student) => {
        const rec = recordsMap[student.id];
        if (!rec) return null;
        return {
          studentId: student.id,
          subject: filters.sessionSubject,
          date: filters.sessionDate,
          semester: student.semester,
          section: student.section,
          status: rec.status,
        };
      })
      .filter(Boolean);

    dispatch(saveSessionAttendance({ entries }));
  };

  const handleTestDuplicateGuard = () => {
    if (classStudents.length === 0) return;
    const first = classStudents[0];
    dispatch(
      addAttendanceStrict({
        studentId: first.id,
        subject: filters.sessionSubject,
        date: filters.sessionDate,
        semester: first.semester,
        section: first.section,
        status: recordsMap[first.id]?.status || 'P',
      })
    );
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    dispatch(addSubject(newSubject.trim()));
    dispatch(setSessionSubject(newSubject.trim()));
    setNewSubject('');
  };

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card" style={{ borderLeft: '4px solid #6366f1' }}>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Total Class Students</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{summary.totalStudents}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Present (P)</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#34d399' }}>
            {summary.presentCount}
          </div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Absent (A)</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f87171' }}>
            {summary.absentCount}
          </div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Late (L)</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#fbbf24' }}>
            {summary.lateCount}
          </div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Placed (PL) / Engaged (E)</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#60a5fa' }}>
            {summary.placedCount} / {summary.engagedCount}
          </div>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Class Session Selection</h2>
          <form onSubmit={handleAddSubject} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="input"
              style={{ width: '200px' }}
              placeholder="New subject name..."
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
            />
            <button type="submit" className="btn btn-outline">
              <Plus size={15} />
              Add Subject
            </button>
          </form>
        </div>

        <div className="controls-grid">
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Date
            </label>
            <input
              type="date"
              className="input"
              value={filters.sessionDate}
              onChange={(e) => dispatch(setSessionDate(e.target.value))}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Subject
            </label>
            <select
              className="select"
              value={filters.sessionSubject}
              onChange={(e) => dispatch(setSessionSubject(e.target.value))}
            >
              {subjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Semester
            </label>
            <select
              className="select"
              value={filters.sessionSemester}
              onChange={(e) => dispatch(setSessionSemester(e.target.value))}
            >
              <option value="All">All Semesters</option>
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Section
            </label>
            <select
              className="select"
              value={filters.sessionSection}
              onChange={(e) => dispatch(setSessionSection(e.target.value))}
            >
              <option value="All">All Sections</option>
              {['A', 'B', 'C'].map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {saveError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(239, 68, 68, 0.16)',
            border: '1px solid #ef4444',
            color: '#fca5a5',
            padding: '12px 14px',
            borderRadius: '10px',
            marginBottom: '16px',
            fontSize: '0.9rem',
          }}
        >
          <AlertCircle size={17} />
          <span>{saveError}</span>
        </div>
      )}

      {lastSavedMessage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid #10b981',
            color: '#34d399',
            padding: '12px 14px',
            borderRadius: '10px',
            marginBottom: '16px',
            fontSize: '0.9rem',
          }}
        >
          <CheckCircle2 size={17} />
          <span>{lastSavedMessage}</span>
        </div>
      )}

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Registered Students ({classStudents.length})
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Mark Present (P), Absent (A), Late (L), Internship Placed (PL), or Official Engagement (E)
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleTestDuplicateGuard}
            >
              Test Duplicate Guard
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={handleSaveSession}
              disabled={saveStatus === 'loading'}
            >
              <Save size={16} />
              {saveStatus === 'loading' ? 'Saving...' : 'Save Session'}
            </button>
          </div>
        </div>

        {classStudents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
            No students registered for Semester {filters.sessionSemester}, Section{' '}
            {filters.sessionSection}. Adjust class filters or add students in the Students tab.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Dept / Sem / Sec</th>
                  <th>Current Status</th>
                  <th>Mark / Update Attendance</th>
                </tr>
              </thead>
              <tbody>
                {classStudents.map((student) => {
                  const current = recordsMap[student.id]?.status || '';
                  const meta = ATTENDANCE_STATUSES.find((s) => s.code === current);

                  return (
                    <tr key={student.id}>
                      <td style={{ fontWeight: 700, color: '#818cf8' }}>{student.id}</td>
                      <td style={{ fontWeight: 600 }}>{student.name}</td>
                      <td style={{ color: '#94a3b8' }}>
                        {student.department} • Sem {student.semester} • Sec {student.section}
                      </td>
                      <td>
                        {meta ? (
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              background: `${meta.color}24`,
                              color: meta.color,
                            }}
                          >
                            {meta.code} — {meta.label}
                          </span>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.84rem' }}>Not Marked</span>
                        )}
                      </td>
                      <td>
                        <div className="status-pills">
                          {ATTENDANCE_STATUSES.map((st) => {
                            const active = current === st.code;
                            return (
                              <button
                                key={st.code}
                                type="button"
                                className="status-pill"
                                title={st.label}
                                style={
                                  active
                                    ? {
                                        background: st.color,
                                        borderColor: st.color,
                                        color: '#090d16',
                                      }
                                    : undefined
                                }
                                onClick={() => handleMark(student, st.code)}
                              >
                                {st.code}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
