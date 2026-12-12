import { combineReducers, configureStore } from '@reduxjs/toolkit';
import studentsReducer from '../features/students/studentsSlice';
import attendanceReducer from '../features/attendance/attendanceSlice';
import filtersReducer from '../features/filters/filtersSlice';
import {
  loggerMiddleware,
  persistenceMiddleware,
} from './middleware/loggerMiddleware';
import { loadPersistedState } from '../utils/storage';

const rootReducer = combineReducers({
  students: studentsReducer,
  attendance: attendanceReducer,
  filters: filtersReducer,
});

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: true }).concat(
        loggerMiddleware,
        persistenceMiddleware
      ),
  });
}

export const store = createAppStore(loadPersistedState());
