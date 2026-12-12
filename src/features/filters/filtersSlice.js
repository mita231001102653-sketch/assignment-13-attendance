import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Student Directory filters
  studentSearch: '',
  departmentFilter: 'All',
  semesterFilter: 'All',
  sectionFilter: 'All',
  // Class Session selection
  sessionDate: '2026-12-11',
  sessionSubject: 'React & Redux Toolkit',
  sessionSemester: '6',
  sessionSection: 'A',
  // Reports & Threshold filters
  reportStudentId: 'All',
  reportSubject: 'All',
  reportSemester: 'All',
  reportStartDate: '',
  reportEndDate: '',
  reportMode: 'daily', // 'daily' | 'monthly'
  lowAttendanceThreshold: 45,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setStudentSearch(state, action) {
      state.studentSearch = action.payload;
    },
    setDepartmentFilter(state, action) {
      state.departmentFilter = action.payload;
    },
    setSemesterFilter(state, action) {
      state.semesterFilter = action.payload;
    },
    setSectionFilter(state, action) {
      state.sectionFilter = action.payload;
    },
    setSessionDate(state, action) {
      state.sessionDate = action.payload;
    },
    setSessionSubject(state, action) {
      state.sessionSubject = action.payload;
    },
    setSessionSemester(state, action) {
      state.sessionSemester = action.payload;
    },
    setSessionSection(state, action) {
      state.sessionSection = action.payload;
    },
    setReportStudentId(state, action) {
      state.reportStudentId = action.payload;
    },
    setReportSubject(state, action) {
      state.reportSubject = action.payload;
    },
    setReportSemester(state, action) {
      state.reportSemester = action.payload;
    },
    setReportStartDate(state, action) {
      state.reportStartDate = action.payload;
    },
    setReportEndDate(state, action) {
      state.reportEndDate = action.payload;
    },
    setReportMode(state, action) {
      state.reportMode = action.payload;
    },
    setLowAttendanceThreshold(state, action) {
      const val = Number(action.payload);
      state.lowAttendanceThreshold = Number.isNaN(val)
        ? 45
        : Math.max(0, Math.min(100, val));
    },
    resetReportFilters(state) {
      state.reportStudentId = 'All';
      state.reportSubject = 'All';
      state.reportSemester = 'All';
      state.reportStartDate = '';
      state.reportEndDate = '';
    },
  },
});

export const {
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  setSessionDate,
  setSessionSubject,
  setSessionSemester,
  setSessionSection,
  setReportStudentId,
  setReportSubject,
  setReportSemester,
  setReportStartDate,
  setReportEndDate,
  setReportMode,
  setLowAttendanceThreshold,
  resetReportFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;

export const selectFilters = (state) => state.filters;
