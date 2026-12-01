import { useState, useMemo, useRef } from 'react';
import { useLocalStorage, getGreeting, formatDateKey, calculateStreak, startOfWeek } from './utils';
import HabitTracker from './HabitTracker';
import GymTracker from './GymTracker';
import './index.css';

const HabitsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const GymIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6.5 6.5h11" />
    <path d="M6.5 17.5h11" />
    <path d="M12 6.5v11" />
    <rect x="2" y="8.5" width="4" height="7" rx="1" />
    <rect x="18" y="8.5" width="4" height="7" rx="1" />
    <rect x="4" y="10" width="2" height="4" rx="0.5" />
    <rect x="18" y="10" width="2" height="4" rx="0.5" />
  </svg>
);

const StatsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 20V10" />
    <path d="M12 20V4" />
    <path d="M6 20v-6" />
  </svg>
);

function StatsView({ habits, completions, workouts }) {
  const todayKey = formatDateKey();

  const stats = useMemo(() => {
    const completedToday = habits.filter(
      (h) => completions[`${h.id}_${todayKey}`]
    ).length;

    let bestStreak = 0;
    let totalCompleted = 0;
    habits.forEach((h) => {
      const streak = calculateStreak(h.id, completions);
      if (streak > bestStreak) bestStreak = streak;
    });

    Object.values(completions).forEach((v) => {
      if (v) totalCompleted++;
    });

    // Completed last 7 days
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = formatDateKey(d);
      const count = habits.filter((h) => completions[`${h.id}_${key}`]).length;
      last7.push({
        day: d.toLocaleDateString('es-ES', { weekday: 'short' }),
        count,
        max: habits.length,
      });
    }

    // Racha de semanas cumpliendo 3 entrenos (la semana actual cuenta si ya está cumplida)
    const perWeek = {};
    workouts.forEach((w) => {
      const k = formatDateKey(startOfWeek(new Date(w.date)));
      perWeek[k] = (perWeek[k] || 0) + 1;
    });
    let weekStreak = 0;
    const cursor = startOfWeek();
    if ((perWeek[formatDateKey(cursor)] || 0) >= 3) weekStreak++;
    for (let i = 0; i < 104; i++) {
      cursor.setDate(cursor.getDate() - 7);
      if ((perWeek[formatDateKey(cursor)] || 0) >= 3) weekStreak++;
      else break;
    }

    // Entrenos por semana (últimas 8 semanas)
    const weeks = [];
    const ws = startOfWeek();
    ws.setDate(ws.getDate() - 7 * 7);
    for (let i = 0; i < 8; i++) {
      const key = formatDateKey(ws);
      weeks.push({
        label: ws.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
        count: perWeek[key] || 0,
      });
      ws.setDate(ws.getDate() + 7);
    }

    return { completedToday, bestStreak, totalCompleted, last7, totalWorkouts: workouts.length, weekStreak, weeks };
  }, [habits, completions, workouts, todayKey]);

  return (
    <>
      <div className="section-header">
        <h2>
          <span className="emoji">📊</span>
          Estadísticas
        </h2>
      </div>

      <div className="gym-stats">
        <div className="gym-stat-card">
          <div className="gs-value gradient">{stats.bestStreak}</div>
          <div className="gs-label">Mejor racha</div>
        </div>
        <div className="gym-stat-card">
          <div className="gs-value gradient">{stats.totalCompleted}</div>
          <div className="gs-label">Total completados</div>
        </div>
      </div>

      <div className="gym-stats">
        <div className="gym-stat-card">
          <div className="gs-value gradient">{habits.length}</div>
          <div className="gs-label">Hábitos activos</div>
        </div>
        <div className="gym-stat-card">
          <div className="gs-value gradient">{stats.totalWorkouts}</div>
          <div className="gs-label">Entrenamientos</div>
        </div>
      </div>

      {/* Weekly chart */}
      <div className="heatmap-section">
        <div className="heatmap-card">
          <div className="heatmap-title">Hábitos completados — Últimos 7 días</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120, padding: '0 4px' }}>
            {stats.last7.map((d, i) => {
              const pct = d.max > 0 ? (d.count / d.max) * 100 : 0;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: pct > 0 ? '#D42B2E' : '#555' }}>
                    {d.count}
                  </span>
                  <div style={{
                    width: '100%',
                    height: `${Math.max(pct, 4)}%`,
                    minHeight: 4,
                    background: pct > 0
                      ? 'linear-gradient(180deg, #D42B2E 0%, #C21313 100%)'
                      : 'rgba(255,255,255,0.05)',
                    borderRadius: 4,
                    transition: 'height 0.5s ease',
                    boxShadow: pct > 50 ? '0 0 8px rgba(212, 43, 46, 0.3)' : 'none',
                  }} />
                  <span style={{ fontSize: 10, color: '#555', textTransform: 'capitalize' }}>
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Gym por semana */}
      <div className="heatmap-section">
        <div className="heatmap-card">
          <div className="heatmap-title">
            Gym por semana · <span className="streak-inline">🔥 {stats.weekStreak} semana{stats.weekStreak === 1 ? '' : 's'} cumpliendo 3/3</span>
          </div>
          <div className="week-bars">
            {stats.weeks.map((w, i) => (
              <div key={i} className="week-bar" title={`Semana del ${w.label}: ${w.count} entrenos`}>
                <span className="week-bar-value">{w.count}</span>
                <div className="week-bar-track">
                  <div
                    className={`week-bar-fill${w.count >= 3 ? ' goal' : ''}`}
                    style={{ height: `${Math.min(100, (w.count / 3) * 100)}%` }}
                  />
                </div>
                <span className="week-bar-label">{w.label}</span>
              </div>
            ))}
          </div>
          <div className="week-bars-goal">Objetivo: 3 entrenos por semana</div>
        </div>
      </div>

      <BackupCard />
    </>
  );
}

const BACKUP_KEYS = ['stark_habits', 'stark_completions', 'stark_workouts'];

function BackupCard() {
  const fileRef = useRef(null);

  const exportData = () => {
    const data = {};
    BACKUP_KEYS.forEach((k) => {
      data[k] = JSON.parse(localStorage.getItem(k) || 'null');
    });
    const blob = new Blob([JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), data }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `starktracker-backup-${formatDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const data = parsed.data || parsed;
      if (!BACKUP_KEYS.some((k) => k in data)) throw new Error('formato');
      if (!window.confirm('Esto reemplaza tus datos actuales por los del backup. ¿Continuar?')) return;
      BACKUP_KEYS.forEach((k) => {
        if (k in data && data[k] !== null) localStorage.setItem(k, JSON.stringify(data[k]));
      });
      window.location.reload();
    } catch {
      window.alert('El archivo no es un backup válido de StarkTracker.');
    }
  };

  return (
    <div className="heatmap-section">
      <div className="heatmap-card backup-card">
        <div className="heatmap-title">Copia de seguridad</div>
        <p>Tus datos viven solo en este dispositivo. Exporta un backup de vez en cuando para no perderlos.</p>
        <div className="backup-actions">
          <button onClick={exportData}>⬇ Exportar</button>
          <button onClick={() => fileRef.current?.click()}>⬆ Importar</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importData} />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // Si quedó un entreno en curso (app cerrada en el gym), abre directo en Gym
  const [activeTab, setActiveTab] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('stark_active_session')) ? 'gym' : 'habits';
    } catch {
      return 'habits';
    }
  });
  const [habits, setHabits] = useLocalStorage('stark_habits', []);
  const [completions, setCompletions] = useLocalStorage('stark_completions', {});
  const [workouts, setWorkouts] = useLocalStorage('stark_workouts', []);

  const todayKey = formatDateKey();
  const greeting = getGreeting();

  // Quick stats for header
  const completedToday = habits.filter(
    (h) => completions[`${h.id}_${todayKey}`]
  ).length;

  let bestStreak = 0;
  habits.forEach((h) => {
    const streak = calculateStreak(h.id, completions);
    if (streak > bestStreak) bestStreak = streak;
  });

  const weekStart = startOfWeek();
  const gymThisWeek = workouts.filter((w) => new Date(w.date) >= weekStart).length;

  const todayFormatted = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-top">
          <div className="header-logo">
            <div className="header-logo-icon">⚡</div>
            <h1>Stark<span>Tracker</span></h1>
          </div>
          <span className="header-date">{todayFormatted}</span>
        </div>
        <p className="header-greeting">
          {greeting}, <strong>guerrero</strong> 🔥
        </p>
      </header>

      {/* Stats Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-value">{completedToday}/{habits.length}</div>
          <div className="stat-label">Hoy</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-value fire">{bestStreak}</div>
          <div className="stat-label">Racha</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏋️</div>
          <div className="stat-value">{gymThisWeek}/3</div>
          <div className="stat-label">Gym semana</div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'habits' && (
        <HabitTracker
          habits={habits}
          setHabits={setHabits}
          completions={completions}
          setCompletions={setCompletions}
        />
      )}
      {activeTab === 'gym' && (
        <GymTracker workouts={workouts} setWorkouts={setWorkouts} />
      )}
      {activeTab === 'stats' && (
        <StatsView habits={habits} completions={completions} workouts={workouts} />
      )}

      {/* Bottom Navigation */}
      <nav className="bottom-nav" id="main-nav">
        <button
          className={`nav-item${activeTab === 'habits' ? ' active' : ''}`}
          onClick={() => setActiveTab('habits')}
          id="nav-habits"
        >
          <HabitsIcon />
          <span>Hábitos</span>
        </button>
        <button
          className={`nav-item${activeTab === 'gym' ? ' active' : ''}`}
          onClick={() => setActiveTab('gym')}
          id="nav-gym"
        >
          <GymIcon />
          <span>Gym</span>
        </button>
        <button
          className={`nav-item${activeTab === 'stats' ? ' active' : ''}`}
          onClick={() => setActiveTab('stats')}
          id="nav-stats"
        >
          <StatsIcon />
          <span>Stats</span>
        </button>
      </nav>
    </div>
  );
}
