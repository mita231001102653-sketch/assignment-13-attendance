import { beforeEach, describe, expect, it } from 'vitest';
import { createAppStore } from '../../store/store';
import {
  clearActionLogs,
  getActionLogs,
} from '../../store/middleware/loggerMiddleware';
import {
  addStudent,
  deleteStudent,
  fetchStudents,
  selectAllStudents,
  selectStudentsError,
  updateStudent,
} from '../students/studentsSlice';
import {
  addAttendanceStrict,
  markAttendance,
  saveSessionAttendance,
  selectAllAttendanceRecords,
  selectAttendanceSaveError,
} from '../attendance/attendanceSlice';
import {
  setDepartmentFilter,
  setLowAttendanceThreshold,
  setReportMode,
  setStudentSearch,
} from '../filters/filtersSlice';
import {
  selectFilteredStudents,
  selectLowAttendanceStudents,
  selectPeriodReportSummaries,
  selectSessionSummary,
  selectStudentAttendanceSummaries,
  selectSubjectSummaries,
} from '../selectors/attendanceSelectors';

describe('AttendPulse Redux Toolkit Store Flows', () => {
  beforeEach(() => {
    clearActionLogs();
  });

  it('adds, edits, deletes students, prevents duplicate IDs, and filters directory', () => {
    const store = createAppStore();
    const initialCount = selectAllStudents(store.getState()).length;

    store.dispatch(
      addStudent({
        id: 'STU-200',
        name: 'Kabir Bose',
        department: 'CSE',
        semester: '6',
        section: 'A',
        email: 'kabir@campus.edu',
      })
    );
    expect(selectAllStudents(store.getState())).toHaveLength(initialCount + 1);

    // Duplicate ID should be rejected
    store.dispatch(
      addStudent({
        id: 'STU-200',
        name: 'Duplicate',
        department: 'CSE',
        semester: '6',
        section: 'A',
        email: 'dup@campus.edu',
      })
    );
    expect(selectStudentsError(store.getState())).toContain('already exists');
    expect(selectAllStudents(store.getState())).toHaveLength(initialCount + 1);

    store.dispatch(
      updateStudent({
        originalId: 'STU-200',
        updates: { name: 'Kabir B. Bose', section: 'B' },
      })
    );
    const updated = selectAllStudents(store.getState()).find(
      (s) => s.id === 'STU-200'
    );
    expect(updated.name).toBe('Kabir B. Bose');
    expect(updated.section).toBe('B');

    store.dispatch(setStudentSearch('kabir'));
    store.dispatch(setDepartmentFilter('CSE'));
    expect(selectFilteredStudents(store.getState())).toHaveLength(1);

    store.dispatch(deleteStudent('STU-200'));
    expect(selectAllStudents(store.getState())).toHaveLength(initialCount);
  });

  it('prevents duplicate attendance entries for same student, subject, and date', () => {
    const store = createAppStore();
    const countBefore = selectAllAttendanceRecords(store.getState()).length;

    store.dispatch(
      addAttendanceStrict({
        studentId: 'STU-101',
        subject: 'React & Redux Toolkit',
        date: '2026-12-08',
        semester: '6',
        section: 'A',
        status: 'A',
      })
    );

    expect(selectAttendanceSaveError(store.getState())).toContain(
      'Duplicate entry prevented'
    );
    expect(selectAllAttendanceRecords(store.getState())).toHaveLength(countBefore);

    // Updating existing record via markAttendance updates in place without duplicating
    store.dispatch(
      markAttendance({
        studentId: 'STU-104',
        subject: 'React & Redux Toolkit',
        date: '2026-12-08',
        semester: '6',
        section: 'A',
        status: 'P',
      })
    );
    expect(selectAllAttendanceRecords(store.getState())).toHaveLength(countBefore);
  });

  it('calculates percentages, identifies students below threshold, and aggregates subject & period reports', () => {
    const store = createAppStore();

    // Seed data has STU-104 with 1 P out of 4 classes = 25% (< 45%)
    const summaries = selectStudentAttendanceSummaries(store.getState());
    const rohan = summaries.find((s) => s.student.id === 'STU-104');
    expect(rohan.percentage).toBe(25);
    expect(rohan.belowThreshold).toBe(true);

    const atRisk = selectLowAttendanceStudents(store.getState());
    expect(atRisk.some((s) => s.student.id === 'STU-104')).toBe(true);

    store.dispatch(setLowAttendanceThreshold(20));
    expect(
      selectLowAttendanceStudents(store.getState()).some(
        (s) => s.student.id === 'STU-104'
      )
    ).toBe(false);

    const subjects = selectSubjectSummaries(store.getState());
    expect(subjects.length).toBeGreaterThanOrEqual(3);

    const daily = selectPeriodReportSummaries(store.getState());
    expect(daily.length).toBeGreaterThanOrEqual(4);

    store.dispatch(setReportMode('monthly'));
    const monthly = selectPeriodReportSummaries(store.getState());
    expect(monthly.map((m) => m.period)).toEqual(['2026-12']);

    const sessionSummary = selectSessionSummary(store.getState());
    expect(sessionSummary.totalStudents).toBe(4);
  });

  it('handles async thunks (fetchStudents & saveSessionAttendance) and logs actions in middleware', async () => {
    const store = createAppStore();

    await store.dispatch(fetchStudents({ simulateError: true }));
    expect(store.getState().students.status).toBe('failed');

    await store.dispatch(fetchStudents());
    expect(store.getState().students.status).toBe('succeeded');

    await store.dispatch(
      saveSessionAttendance({
        entries: [
          {
            studentId: 'STU-101',
            subject: 'Software Engineering',
            date: '2026-12-12',
            semester: '6',
            section: 'A',
            status: 'P',
          },
        ],
      })
    );
    expect(store.getState().attendance.saveStatus).toBe('succeeded');

    const logs = getActionLogs();
    expect(
      logs.some((entry) => entry.type === 'attendance/saveSessionAttendance/fulfilled')
    ).toBe(true);
  });
});
