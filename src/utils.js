import { useState, useEffect } from 'react';

// Guarda el estado en localStorage. Las actualizaciones funcionales
// (setX(prev => ...)) usan siempre el valor más reciente.
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

// Clave de fecha YYYY-MM-DD en hora LOCAL (toISOString usa UTC y
// en Argentina movía todo lo hecho después de las 21 h al día siguiente).
export function formatDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Lunes 00:00 de la semana de la fecha dada
export function startOfWeek(referenceDate = new Date()) {
  const d = new Date(referenceDate);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getWeekDays(referenceDate = new Date()) {
  const monday = startOfWeek(referenceDate);
  const todayKey = formatDateKey();
  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return dayNames.map((name, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const dateKey = formatDateKey(date);
    return { name, num: date.getDate(), dateKey, isToday: dateKey === todayKey };
  });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export function calculateStreak(habitId, completions) {
  let streak = 0;
  const date = new Date();
  date.setHours(12, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const key = formatDateKey(date);
    if (completions[`${habitId}_${key}`]) {
      streak++;
    } else if (i > 0) {
      break;
    }
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export function formatDuration(ms) {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export function formatKg(n) {
  if (n >= 1000) return `${(n / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} t`;
  return `${Math.round(n).toLocaleString('es-AR')} kg`;
}
