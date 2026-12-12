# Assignment 13 — AttendPulse (Redux Toolkit Student Attendance Management System)

A Student Attendance Management System built with React, Redux Toolkit, and Recharts, implementing:

- `configureStore()` with separated `students`, `attendance`, and `filters` slices
- `createSlice()`, `useDispatch()`, `useSelector()`, `createAsyncThunk()`, and `extraReducers`
- Student directory CRUD (ID, name, department, semester, section, email) with search & filters
- Class session marking (`P`, `A`, `L`, `PL`, `E`) with duplicate-entry protection per `(studentId, subject, date)`
- Derived & memoized selectors (`createSelector`) for attendance percentages, configurable low-attendance threshold alerts (default 45%), and summaries by student, subject, and date
- Daily and monthly attendance reports with filters (student, subject, semester, date range), Recharts visualizations, and CSV export
- Custom action-logging middleware and `localStorage` persistence middleware
- Unit tests via Vitest (`npm test`)

## Scripts

```bash
npm install
npm run dev
npm test
npm run build
```
