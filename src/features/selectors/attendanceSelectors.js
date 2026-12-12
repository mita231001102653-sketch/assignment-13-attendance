import { createSelector } from '@reduxjs/toolkit';
import { selectAllStudents } from '../students/studentsSlice';
import { selectAllAttendanceRecords } from '../attendance/attendanceSlice';
import { selectFilters } from '../filters/filtersSlice';

const ATTENDED_CODES = new Set(['P', 'L', 'PL', 'E']);

export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    const query = filters.studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      const matchQuery =
        !query ||
        s.id.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query);
      const matchDept =
        filters.departmentFilter === 'All' ||
        s.department === filters.departmentFilter;
      const matchSem =
        filters.semesterFilter === 'All' || s.semester === filters.semesterFilter;
      const matchSec =
        filters.sectionFilter === 'All' || s.section === filters.sectionFilter;
      return matchQuery && matchDept && matchSem && matchSec;
    });
  }
);

export const selectClassStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) =>
    students.filter((s) => {
      const matchSem =
        filters.sessionSemester === 'All' ||
        s.semester === filters.sessionSemester;
      const matchSec =
        filters.sessionSection === 'All' || s.section === filters.sessionSection;
      return matchSem && matchSec;
    })
);

export const selectSessionRecordsMap = createSelector(
  [selectAllAttendanceRecords, selectFilters],
  (records, filters) => {
    const map = {};
    records.forEach((r) => {
      if (
        r.date === filters.sessionDate &&
        r.subject === filters.sessionSubject
      ) {
        map[r.studentId] = r;
      }
    });
    return map;
  }
);

export const selectSessionSummary = createSelector(
  [selectClassStudents, selectSessionRecordsMap],
  (classStudents, recordsMap) => {
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let placedCount = 0;
    let engagedCount = 0;

    classStudents.forEach((s) => {
      const status = recordsMap[s.id]?.status;
      if (status === 'P') presentCount += 1;
      else if (status === 'A') absentCount += 1;
      else if (status === 'L') lateCount += 1;
      else if (status === 'PL') placedCount += 1;
      else if (status === 'E') engagedCount += 1;
    });

    return {
      totalStudents: classStudents.length,
      presentCount,
      absentCount,
      lateCount,
      placedCount,
      engagedCount,
    };
  }
);

export const selectFilteredReportRecords = createSelector(
  [selectAllAttendanceRecords, selectAllStudents, selectFilters],
  (records, students, filters) => {
    const studentMap = new Map(students.map((s) => [s.id, s]));

    return records.filter((r) => {
      const student = studentMap.get(r.studentId);
      const matchStudent =
        filters.reportStudentId === 'All' ||
        r.studentId === filters.reportStudentId;
      const matchSubject =
        filters.reportSubject === 'All' || r.subject === filters.reportSubject;
      const sem = r.semester || student?.semester || '';
      const matchSemester =
        filters.reportSemester === 'All' || sem === filters.reportSemester;
      const matchStart =
        !filters.reportStartDate || r.date >= filters.reportStartDate;
      const matchEnd = !filters.reportEndDate || r.date <= filters.reportEndDate;
      return (
        matchStudent &&
        matchSubject &&
        matchSemester &&
        matchStart &&
        matchEnd
      );
    });
  }
);

export const selectStudentAttendanceSummaries = createSelector(
  [selectAllStudents, selectFilteredReportRecords, selectFilters],
  (students, filteredRecords, filters) => {
    const threshold = filters.lowAttendanceThreshold;

    const list = students
      .filter((s) => {
        const matchStudent =
          filters.reportStudentId === 'All' || s.id === filters.reportStudentId;
        const matchSemester =
          filters.reportSemester === 'All' ||
          s.semester === filters.reportSemester;
        return matchStudent && matchSemester;
      })
      .map((student) => {
        const recs = filteredRecords.filter((r) => r.studentId === student.id);
        let present = 0;
        let absent = 0;
        let late = 0;
        let placed = 0;
        let engaged = 0;

        recs.forEach((r) => {
          if (r.status === 'P') present += 1;
          else if (r.status === 'A') absent += 1;
          else if (r.status === 'L') late += 1;
          else if (r.status === 'PL') placed += 1;
          else if (r.status === 'E') engaged += 1;
        });

        const totalClasses = recs.length;
        const attended = recs.filter((r) => ATTENDED_CODES.has(r.status)).length;
        const percentage =
          totalClasses > 0 ? Number(((attended / totalClasses) * 100).toFixed(1)) : 0;

        return {
          student,
          totalClasses,
          attended,
          present,
          absent,
          late,
          placed,
          engaged,
          percentage,
          belowThreshold: totalClasses > 0 && percentage < threshold,
        };
      });

    return list;
  }
);

export const selectLowAttendanceStudents = createSelector(
  [selectStudentAttendanceSummaries],
  (summaries) => summaries.filter((item) => item.belowThreshold)
);

export const selectSubjectSummaries = createSelector(
  [selectFilteredReportRecords],
  (records) => {
    const grouped = {};
    records.forEach((r) => {
      if (!grouped[r.subject]) {
        grouped[r.subject] = {
          subject: r.subject,
          total: 0,
          attended: 0,
          absent: 0,
          late: 0,
        };
      }
      grouped[r.subject].total += 1;
      if (ATTENDED_CODES.has(r.status)) grouped[r.subject].attended += 1;
      if (r.status === 'A') grouped[r.subject].absent += 1;
      if (r.status === 'L') grouped[r.subject].late += 1;
    });

    return Object.values(grouped).map((g) => ({
      ...g,
      percentage:
        g.total > 0 ? Number(((g.attended / g.total) * 100).toFixed(1)) : 0,
    }));
  }
);

export const selectPeriodReportSummaries = createSelector(
  [selectFilteredReportRecords, selectFilters],
  (records, filters) => {
    const grouped = {};
    records.forEach((r) => {
      const periodKey =
        filters.reportMode === 'monthly' ? r.date.slice(0, 7) : r.date;
      if (!grouped[periodKey]) {
        grouped[periodKey] = {
          period: periodKey,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          placed: 0,
          engaged: 0,
        };
      }
      grouped[periodKey].total += 1;
      if (r.status === 'P') grouped[periodKey].present += 1;
      else if (r.status === 'A') grouped[periodKey].absent += 1;
      else if (r.status === 'L') grouped[periodKey].late += 1;
      else if (r.status === 'PL') grouped[periodKey].placed += 1;
      else if (r.status === 'E') grouped[periodKey].engaged += 1;
    });

    return Object.values(grouped)
      .map((item) => {
        const attended =
          item.present + item.late + item.placed + item.engaged;
        return {
          ...item,
          percentage:
            item.total > 0
              ? Number(((attended / item.total) * 100).toFixed(1))
              : 0,
        };
      })
      .sort((a, b) => a.period.localeCompare(b.period));
  }
);

export const selectOverallStatusBreakdown = createSelector(
  [selectFilteredReportRecords],
  (records) => {
    const counts = { P: 0, A: 0, L: 0, PL: 0, E: 0 };
    records.forEach((r) => {
      if (counts[r.status] !== undefined) counts[r.status] += 1;
    });
    return [
      { name: 'Present (P)', code: 'P', value: counts.P, color: '#10b981' },
      { name: 'Absent (A)', code: 'A', value: counts.A, color: '#ef4444' },
      { name: 'Late (L)', code: 'L', value: counts.L, color: '#f59e0b' },
      { name: 'Placed (PL)', code: 'PL', value: counts.PL, color: '#3b82f6' },
      { name: 'Engaged (E)', code: 'E', value: counts.E, color: '#a855f7' },
    ].filter((d) => d.value > 0);
  }
);
