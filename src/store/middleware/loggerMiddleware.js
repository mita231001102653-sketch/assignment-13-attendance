import { savePersistedState } from '../../utils/storage';

const actionLogs = [];
const listeners = new Set();

export function getActionLogs() {
  return [...actionLogs];
}

export function subscribeActionLogs(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function clearActionLogs() {
  actionLogs.length = 0;
  listeners.forEach((fn) => fn(getActionLogs()));
}

export const loggerMiddleware = (store) => (next) => (action) => {
  const start = performance.now();
  const result = next(action);
  const durationMs = Number((performance.now() - start).toFixed(2));
  const state = store.getState();

  actionLogs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: action.type,
    timestamp: new Date().toLocaleTimeString(),
    durationMs,
    studentCount: state.students.items.length,
    recordCount: state.attendance.records.length,
  });

  if (actionLogs.length > 40) {
    actionLogs.pop();
  }
  listeners.forEach((fn) => fn(getActionLogs()));
  return result;
};

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();

  savePersistedState({
    students: {
      items: state.students.items,
      status: 'succeeded',
      error: null,
    },
    attendance: {
      records: state.attendance.records,
      subjects: state.attendance.subjects,
      saveStatus: 'idle',
      saveError: null,
      lastSavedMessage: '',
    },
    filters: state.filters,
  });

  return result;
};
