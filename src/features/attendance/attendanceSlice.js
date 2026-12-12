import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { INITIAL_RECORDS, INITIAL_SUBJECTS } from '../../data/seedData';

export const ATTENDANCE_STATUSES = [
  { code: 'P', label: 'Present', color: '#10b981' },
  { code: 'A', label: 'Absent', color: '#ef4444' },
  { code: 'L', label: 'Late', color: '#f59e0b' },
  { code: 'PL', label: 'Internship Placed', color: '#3b82f6' },
  { code: 'E', label: 'Official Engagement', color: '#a855f7' },
];

export const makeRecordKey = (studentId, subject, date) =>
  `${studentId}__${subject}__${date}`;

export const saveSessionAttendance = createAsyncThunk(
  'attendance/saveSessionAttendance',
  async ({ entries, simulateError = false }, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (simulateError) {
      return rejectWithValue('Simulated server error while saving attendance.');
    }
    if (!entries || entries.length === 0) {
      return rejectWithValue('Select at least one student attendance status before saving.');
    }
    return entries;
  }
);

const initialState = {
  records: INITIAL_RECORDS,
  subjects: INITIAL_SUBJECTS,
  saveStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  saveError: null,
  lastSavedMessage: '',
};

function upsertEntry(records, entry) {
  const key = makeRecordKey(entry.studentId, entry.subject, entry.date);
  const existingIdx = records.findIndex(
    (r) =>
      r.id === key ||
      (r.studentId === entry.studentId &&
        r.subject === entry.subject &&
        r.date === entry.date)
  );
  const normalized = {
    id: key,
    studentId: entry.studentId,
    subject: entry.subject,
    date: entry.date,
    semester: String(entry.semester || ''),
    section: String(entry.section || ''),
    status: entry.status,
    updatedAt: new Date().toISOString(),
  };
  if (existingIdx !== -1) {
    records[existingIdx] = normalized;
  } else {
    records.push(normalized);
  }
}

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    markAttendance(state, action) {
      upsertEntry(state.records, action.payload);
      state.lastSavedMessage = '';
    },
    addAttendanceStrict(state, action) {
      const entry = action.payload;
      const duplicate = state.records.some(
        (r) =>
          r.studentId === entry.studentId &&
          r.subject === entry.subject &&
          r.date === entry.date
      );
      if (duplicate) {
        state.saveError = `Duplicate entry prevented for ${entry.studentId} (${entry.subject} on ${entry.date}).`;
        return;
      }
      state.saveError = null;
      upsertEntry(state.records, entry);
    },
    updateAttendanceRecord(state, action) {
      upsertEntry(state.records, action.payload);
      state.saveError = null;
    },
    deleteAttendanceRecord(state, action) {
      const id = action.payload;
      state.records = state.records.filter((r) => r.id !== id);
    },
    addSubject(state, action) {
      const name = String(action.payload || '').trim();
      if (!name) return;
      if (!state.subjects.some((s) => s.toLowerCase() === name.toLowerCase())) {
        state.subjects.push(name);
      }
    },
    clearAttendanceFeedback(state) {
      state.saveStatus = 'idle';
      state.saveError = null;
      state.lastSavedMessage = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveSessionAttendance.pending, (state) => {
        state.saveStatus = 'loading';
        state.saveError = null;
        state.lastSavedMessage = '';
      })
      .addCase(saveSessionAttendance.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        state.saveError = null;
        action.payload.forEach((entry) => upsertEntry(state.records, entry));
        state.lastSavedMessage = `Saved ${action.payload.length} attendance record(s) with duplicate protection.`;
      })
      .addCase(saveSessionAttendance.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError =
          action.payload || action.error?.message || 'Failed to save attendance.';
      });
  },
});

export const {
  markAttendance,
  addAttendanceStrict,
  updateAttendanceRecord,
  deleteAttendanceRecord,
  addSubject,
  clearAttendanceFeedback,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;

export const selectAllAttendanceRecords = (state) => state.attendance.records;
export const selectAllSubjects = (state) => state.attendance.subjects;
export const selectAttendanceSaveStatus = (state) => state.attendance.saveStatus;
export const selectAttendanceSaveError = (state) => state.attendance.saveError;
export const selectLastSavedMessage = (state) => state.attendance.lastSavedMessage;
