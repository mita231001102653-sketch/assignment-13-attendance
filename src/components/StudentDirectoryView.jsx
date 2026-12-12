import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit2, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import {
  addStudent,
  clearStudentError,
  deleteStudent,
  fetchStudents,
  selectStudentsError,
  selectStudentsStatus,
  updateStudent,
} from '../features/students/studentsSlice';
import {
  selectFilters,
  setDepartmentFilter,
  setSectionFilter,
  setSemesterFilter,
  setStudentSearch,
} from '../features/filters/filtersSlice';
import { selectFilteredStudents } from '../features/selectors/attendanceSelectors';

const EMPTY_FORM = {
  id: '',
  name: '',
  department: 'CSE',
  semester: '6',
  section: 'A',
  email: '',
};

export default function StudentDirectoryView() {
  const dispatch = useDispatch();
  const students = useSelector(selectFilteredStudents);
  const filters = useSelector(selectFilters);
  const status = useSelector(selectStudentsStatus);
  const error = useSelector(selectStudentsError);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openAdd = () => {
    dispatch(clearStudentError());
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    dispatch(clearStudentError());
    setEditingId(student.id);
    setForm(student);
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      dispatch(updateStudent({ originalId: editingId, updates: form }));
    } else {
      dispatch(addStudent(form));
    }
    setModalOpen(false);
  };

  return (
    <div>
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              Student Records ({students.length})
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.86rem' }}>
              Add, edit, delete, search, and filter students in Redux Toolkit
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => dispatch(fetchStudents())}
              disabled={status === 'loading'}
            >
              <RefreshCw size={15} />
              {status === 'loading' ? 'Syncing...' : 'Reset / Sync Roster'}
            </button>
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              <Plus size={16} />
              Add Student
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.16)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '10px 12px',
              borderRadius: '10px',
              marginBottom: '14px',
              fontSize: '0.88rem',
            }}
          >
            {error}
          </div>
        )}

        <div className="controls-grid" style={{ marginBottom: '18px' }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: '34px' }}
              placeholder="Search by student ID or name..."
              value={filters.studentSearch}
              onChange={(e) => dispatch(setStudentSearch(e.target.value))}
            />
          </div>

          <select
            className="select"
            value={filters.departmentFilter}
            onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
          >
            <option value="All">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="ME">ME</option>
          </select>

          <select
            className="select"
            value={filters.semesterFilter}
            onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
          >
            <option value="All">All Semesters</option>
            {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={filters.sectionFilter}
            onChange={(e) => dispatch(setSectionFilter(e.target.value))}
          >
            <option value="All">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
            <option value="C">Section C</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Section</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700, color: '#818cf8' }}>{s.id}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.department}</td>
                  <td>Sem {s.semester}</td>
                  <td>Sec {s.section}</td>
                  <td style={{ color: '#94a3b8' }}>{s.email}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '6px 10px' }}
                        onClick={() => openEdit(s)}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '6px 10px' }}
                        onClick={() => dispatch(deleteStudent(s.id))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: '#94a3b8', padding: '28px' }}>
                    No matching students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {editingId ? 'Edit Student Record' : 'Add New Student'}
              </h3>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '6px 8px' }}
                onClick={() => setModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                className="input"
                placeholder="Student ID (e.g. STU-107)"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                required
              />
              <input
                type="text"
                className="input"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <select
                  className="select"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                >
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="ECE">ECE</option>
                  <option value="ME">ME</option>
                </select>
                <select
                  className="select"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                >
                  {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
                    <option key={sem} value={sem}>
                      Sem {sem}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                >
                  <option value="A">Sec A</option>
                  <option value="B">Sec B</option>
                  <option value="C">Sec C</option>
                </select>
              </div>
              <input
                type="email"
                className="input"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
