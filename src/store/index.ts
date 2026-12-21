import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { storage } from '../services/storage';
import ecoReducer from './ecoSlice';

export const store = configureStore({
  reducer: {
    eco: ecoReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Типизированные хуки
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

/**
 * Автосохранение в AsyncStorage: при изменении истории или записей
 * на акции данные записываются в постоянное хранилище.
 */
let prevHistory = store.getState().eco.history;
let prevRegistered = store.getState().eco.registeredEventIds;

export const startPersistence = (): (() => void) =>
  store.subscribe(() => {
    const { history, registeredEventIds } = store.getState().eco;
    if (history !== prevHistory || registeredEventIds !== prevRegistered) {
      prevHistory = history;
      prevRegistered = registeredEventIds;
      void storage.saveEcoData({ history, registeredEventIds });
    }
  });
