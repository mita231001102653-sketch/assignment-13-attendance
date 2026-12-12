import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { INITIAL_STUDENTS } from '../../data/seedData';

export const fetchStudents = createAsyncThunk(
  'students/fetchStudents',
  async ({ simulateError = false } = {}, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (simulateError) {
      return rejectWithValue('Simulated API failure while loading student roster.');
    }
    return INITIAL_STUDENTS;
  }
);

const initialState = {
  items: INITIAL_STUDENTS,
  status: 'succeeded', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    addStudent(state, action) {
      const incoming = action.payload;
      const trimmedId = String(incoming.id || '').trim().toUpperCase();
      if (!trimmedId) return;
      const exists = state.items.some((s) => s.id.toUpperCase() === trimmedId);
      if (exists) {
        state.error = `Student ID "${trimmedId}" already exists.`;
        return;
      }
      state.error = null;
      state.items.unshift({
        id: trimmedId,
        name: String(incoming.name || '').trim(),
        department: String(incoming.department || 'CSE').trim(),
        semester: String(incoming.semester || '1').trim(),
        section: String(incoming.section || 'A').trim().toUpperCase(),
        email: String(incoming.email || '').trim(),
      });
    },
    updateStudent(state, action) {
      const { originalId, updates } = action.payload;
      const idx = state.items.findIndex((s) => s.id === originalId);
      if (idx === -1) return;
      const nextId = String(updates.id || originalId).trim().toUpperCase();
      const duplicate = state.items.some(
        (s, i) => i !== idx && s.id.toUpperCase() === nextId
      );
      if (duplicate) {
        state.error = `Student ID "${nextId}" already belongs to another student.`;
        return;
      }
      state.error = null;
      state.items[idx] = {
        ...state.items[idx],
        ...updates,
        id: nextId,
        section: String(updates.section || state.items[idx].section)
          .trim()
          .toUpperCase(),
      };
    },
    deleteStudent(state, action) {
      const id = action.payload;
      state.items = state.items.filter((s) => s.id !== id);
      state.error = null;
    },
    clearStudentError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
        state.items = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Failed to load students.';
      });
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  clearStudentError,
} = studentsSlice.actions;

export default studentsSlice.reducer;

export const selectAllStudents = (state) => state.students.items;
export const selectStudentsStatus = (state) => state.students.status;
export const selectStudentsError = (state) => state.students.error;
