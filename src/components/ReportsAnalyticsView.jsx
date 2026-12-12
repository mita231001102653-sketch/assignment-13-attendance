import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Download } from 'lucide-react';
import { selectAllStudents } from '../features/students/studentsSlice';
import { selectAllSubjects } from '../features/attendance/attendanceSlice';
import {
  resetReportFilters,
  selectFilters,
  setLowAttendanceThreshold,
  setReportEndDate,
  setReportMode,
  setReportSemester,
  setReportStartDate,
  setReportStudentId,
  setReportSubject,
} from '../features/filters/filtersSlice';
import {
  selectLowAttendanceStudents,
  selectOverallStatusBreakdown,
  selectPeriodReportSummaries,
  selectStudentAttendanceSummaries,
  selectSubjectSummaries,
} from '../features/selectors/attendanceSelectors';

export default function ReportsAnalyticsView() {
  const dispatch = useDispatch();
  const students = useSelector(selectAllStudents);
  const subjects = useSelector(selectAllSubjects);
  const filters = useSelector(selectFilters);

  const studentSummaries = useSelector(selectStudentAttendanceSummaries);
  const lowAttendance = useSelector(selectLowAttendanceStudents);
  const subjectSummaries = useSelector(selectSubjectSummaries);
  const periodSummaries = useSelector(selectPeriodReportSummaries);
  const statusBreakdown = useSelector(selectOverallStatusBreakdown);

  const chartStudents = studentSummaries.map((item) => ({
    name: item.student.name.split(' ')[0],
    percentage: item.percentage,
    belowThreshold: item.belowThreshold,
  }));

  const handleExportCsv = () => {
    const headers =
      'Student ID,Name,Department,Semester,Section,Total Classes,Attended,Present,Absent,Late,Placed,Engaged,Percentage,Below Threshold\n';
    const rows = studentSummaries
      .map(
        (s) =>
          `"${s.student.id}","${s.student.name}",${s.student.department},${s.student.semester},${s.student.section},${s.totalClasses},${s.attended},${s.present},${s.absent},${s.late},${s.placed},${s.engaged},${s.percentage}%,${s.belowThreshold ? 'YES' : 'NO'}`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_report_${filters.reportMode}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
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
          <div>
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>
              Report Filters & Threshold Settings
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Filter by student, subject, semester, date range, and daily/monthly aggregation
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => dispatch(resetReportFilters())}
            >
              Reset Filters
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleExportCsv}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="controls-grid">
          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Student
            </label>
            <select
              className="select"
              value={filters.reportStudentId}
              onChange={(e) => dispatch(setReportStudentId(e.target.value))}
            >
              <option value="All">All Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Subject
            </label>
            <select
              className="select"
              value={filters.reportSubject}
              onChange={(e) => dispatch(setReportSubject(e.target.value))}
            >
              <option value="All">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Semester
            </label>
            <select
              className="select"
              value={filters.reportSemester}
              onChange={(e) => dispatch(setReportSemester(e.target.value))}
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
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              From Date
            </label>
            <input
              type="date"
              className="input"
              value={filters.reportStartDate}
              onChange={(e) => dispatch(setReportStartDate(e.target.value))}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              To Date
            </label>
            <input
              type="date"
              className="input"
              value={filters.reportEndDate}
              onChange={(e) => dispatch(setReportEndDate(e.target.value))}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Report Granularity
            </label>
            <select
              className="select"
              value={filters.reportMode}
              onChange={(e) => dispatch(setReportMode(e.target.value))}
            >
              <option value="daily">Daily Report</option>
              <option value="monthly">Monthly Report</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              Low Threshold (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              className="input"
              value={filters.lowAttendanceThreshold}
              onChange={(e) => dispatch(setLowAttendanceThreshold(e.target.value))}
            />
          </div>
        </div>
      </div>

      {lowAttendance.length > 0 && (
        <div
          className="card"
          style={{
            borderColor: 'rgba(239, 68, 68, 0.5)',
            background: 'rgba(239, 68, 68, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fca5a5', fontWeight: 800, marginBottom: '8px' }}>
            <AlertTriangle size={18} />
            <span>
              Low Attendance Alert (Below {filters.lowAttendanceThreshold}%):{' '}
              {lowAttendance.length} Student(s)
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {lowAttendance.map((item) => (
              <span
                key={item.student.id}
                style={{
                  padding: '5px 12px',
                  borderRadius: '999px',
                  background: 'rgba(239, 68, 68, 0.18)',
                  color: '#fecaca',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                {item.student.name} ({item.student.id}): {item.percentage}%
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="charts-grid">
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>
            Student Attendance Percentages
          </h3>
          <div style={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartStudents}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <Tooltip />
                <ReferenceLine
                  y={filters.lowAttendanceThreshold}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                  {chartStudents.map((entry, idx) => (
                    <Cell
                      key={`bar-${idx}`}
                      fill={entry.belowThreshold ? '#ef4444' : '#10b981'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>
            Status Distribution
          </h3>
          <div style={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  label
                >
                  {statusBreakdown.map((entry, idx) => (
                    <Cell key={`pie-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '14px' }}>
          Student Attendance Summary
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Classes</th>
                <th>P</th>
                <th>A</th>
                <th>L</th>
                <th>PL</th>
                <th>E</th>
                <th>Percentage</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {studentSummaries.map((row) => (
                <tr key={row.student.id}>
                  <td style={{ fontWeight: 700, color: '#818cf8' }}>{row.student.id}</td>
                  <td style={{ fontWeight: 600 }}>{row.student.name}</td>
                  <td>{row.totalClasses}</td>
                  <td style={{ color: '#34d399' }}>{row.present}</td>
                  <td style={{ color: '#f87171' }}>{row.absent}</td>
                  <td style={{ color: '#fbbf24' }}>{row.late}</td>
                  <td style={{ color: '#60a5fa' }}>{row.placed}</td>
                  <td style={{ color: '#c084fc' }}>{row.engaged}</td>
                  <td style={{ fontWeight: 800 }}>{row.percentage}%</td>
                  <td>
                    {row.totalClasses === 0 ? (
                      <span style={{ color: '#64748b' }}>No Data</span>
                    ) : row.belowThreshold ? (
                      <span style={{ color: '#f87171', fontWeight: 700 }}>
                        Below {filters.lowAttendanceThreshold}%
                      </span>
                    ) : (
                      <span style={{ color: '#34d399', fontWeight: 700 }}>On Track</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '12px' }}>
            Summary by Subject
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Records</th>
                  <th>Attended</th>
                  <th>Absent</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {subjectSummaries.map((sub) => (
                  <tr key={sub.subject}>
                    <td style={{ fontWeight: 600 }}>{sub.subject}</td>
                    <td>{sub.total}</td>
                    <td style={{ color: '#34d399' }}>{sub.attended}</td>
                    <td style={{ color: '#f87171' }}>{sub.absent}</td>
                    <td style={{ fontWeight: 800 }}>{sub.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '12px' }}>
            {filters.reportMode === 'monthly' ? 'Monthly Report' : 'Daily Report'}
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{filters.reportMode === 'monthly' ? 'Month' : 'Date'}</th>
                  <th>Total</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {periodSummaries.map((p) => (
                  <tr key={p.period}>
                    <td style={{ fontWeight: 700 }}>{p.period}</td>
                    <td>{p.total}</td>
                    <td style={{ color: '#34d399' }}>{p.present}</td>
                    <td style={{ color: '#f87171' }}>{p.absent}</td>
                    <td style={{ color: '#fbbf24' }}>{p.late}</td>
                    <td style={{ fontWeight: 800 }}>{p.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
