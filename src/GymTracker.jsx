import { useState, useMemo } from 'react';
import AddWorkoutModal from './AddWorkoutModal';
import WorkoutSession, { buildSession, sessionToWorkout } from './WorkoutSession';
import {
  PROGRAM,
  PRINCIPLES,
  getNextDay,
  getSets,
  exerciseKey,
  estimate1RM,
  workoutVolume,
  getBest1RM,
  formatRest,
} from './routine';
import { useLocalStorage, formatDateKey, startOfWeek, formatDuration, formatKg } from './utils';

const TABS = [
  { id: 'train', label: 'Entrenar' },
  { id: 'routine', label: 'Rutina' },
  { id: 'history', label: 'Historial' },
  { id: 'progress', label: 'Progreso' },
];

const formatDate = (iso, opts = { day: 'numeric', month: 'short' }) =>
  new Date(iso).toLocaleDateString('es-ES', opts);

/* ─────────────── Entrenar ─────────────── */
function TrainView({ workouts, onStart, onFreeLog }) {
  const next = getNextDay(workouts);
  const [pickedId, setPickedId] = useState(null);
  const day = PROGRAM.days.find((d) => d.id === pickedId) || next;

  const weekStart = startOfWeek();
  const thisWeek = workouts.filter((w) => new Date(w.date) >= weekStart);
  const doneIds = new Set(thisWeek.map((w) => w.dayId).filter(Boolean));
  const weekVolume = thisWeek.reduce((s, w) => s + workoutVolume(w), 0);

  const totalSets = day.exercises.reduce((n, ex) => n + ex.sets, 0);
  const estMin = Math.round(
    day.exercises.reduce((t, ex) => t + ex.sets * (ex.rest + 45), 0) / 60 + 10
  );

  // Heatmap: 4 semanas completas (lunes a domingo), con datos reales
  const heatmap = useMemo(() => {
    const counts = {};
    workouts.forEach((w) => {
      const k = formatDateKey(new Date(w.date));
      counts[k] = (counts[k] || 0) + 1;
    });
    const start = startOfWeek();
    start.setDate(start.getDate() - 21);
    const todayKey = formatDateKey();
    const cells = [];
    for (let i = 0; i < 28; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = formatDateKey(d);
      const count = counts[key] || 0;
      cells.push({
        key,
        future: key > todayKey,
        today: key === todayKey,
        level: count >= 2 ? 4 : count === 1 ? 3 : 0,
        label: `${d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}: ${count ? `${count} entreno${count > 1 ? 's' : ''}` : 'descanso'}`,
      });
    }
    return cells;
  }, [workouts]);

  return (
    <>
      {/* Semana */}
      <div className="week-card">
        <div className="week-card-top">
          <span className="week-card-title">Esta semana</span>
          <span className="week-card-count">
            <strong>{Math.min(thisWeek.length, 3)}</strong>/3 entrenos
          </span>
        </div>
        <div className="week-days">
          {PROGRAM.days.map((d) => (
            <div key={d.id} className={`week-day${doneIds.has(d.id) ? ' done' : ''}`}>
              <span className="week-day-dot">{doneIds.has(d.id) ? '✓' : d.letter}</span>
              <span className="week-day-name">{d.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Próxima sesión */}
      <div className="next-card">
        <div className="next-label">{pickedId && pickedId !== next.id ? 'Elegiste' : 'Te toca'}</div>
        <div className="next-title">
          <span className="next-emoji">{day.emoji}</span>
          <div>
            <h2>
              Día {day.letter} · {day.name}
            </h2>
            <p>{day.subtitle}</p>
          </div>
        </div>
        <div className="next-meta">
          <span>{day.exercises.length} ejercicios</span>
          <span>{totalSets} series</span>
          <span>~{estMin} min</span>
        </div>
        <ul className="next-list">
          {day.exercises.map((ex) => (
            <li key={ex.id}>
              <span>{ex.name}</span>
              <span className="next-list-sets">
                {ex.sets}×{ex.repMin}–{ex.repMax}
              </span>
            </li>
          ))}
        </ul>
        <button className="modal-submit" onClick={() => onStart(day)} id="start-workout">
          Empezar entrenamiento
        </button>
        <div className="day-switch">
          {PROGRAM.days.map((d) => (
            <button
              key={d.id}
              className={d.id === day.id ? 'active' : ''}
              onClick={() => setPickedId(d.id)}
            >
              {d.letter} · {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="gym-stats">
        <div className="gym-stat-card">
          <div className="gs-value gradient">{workouts.length}</div>
          <div className="gs-label">Entrenamientos</div>
        </div>
        <div className="gym-stat-card">
          <div className="gs-value gradient">{formatKg(weekVolume)}</div>
          <div className="gs-label">Volumen semana</div>
        </div>
      </div>

      <div className="heatmap-section">
        <div className="heatmap-card">
          <div className="heatmap-title">Últimas 4 semanas</div>
          <div className="heatmap-grid heatmap-weekdays">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="heatmap-grid">
            {heatmap.map((cell) => (
              <div
                key={cell.key}
                className={`heatmap-cell level-${cell.level}${cell.future ? ' future' : ''}${cell.today ? ' today' : ''}`}
                title={cell.label}
                aria-label={cell.label}
              />
            ))}
          </div>
        </div>
      </div>

      <button className="add-exercise-btn free-log-btn" onClick={onFreeLog}>
        + Registrar entreno libre (fuera de la rutina)
      </button>
    </>
  );
}

/* ─────────────── Rutina ─────────────── */
function RoutineView() {
  const [openDay, setOpenDay] = useState(PROGRAM.days[0].id);

  return (
    <>
      <div className="routine-hero">
        <h2>{PROGRAM.name}</h2>
        <p>{PROGRAM.description}</p>
      </div>

      <div className="routine-days">
        {PROGRAM.days.map((day) => {
          const open = openDay === day.id;
          return (
            <div key={day.id} className={`routine-day${open ? ' open' : ''}`}>
              <button className="routine-day-head" onClick={() => setOpenDay(open ? null : day.id)}>
                <span className="routine-letter">{day.letter}</span>
                <div className="routine-day-info">
                  <h3>
                    {day.emoji} {day.name}
                  </h3>
                  <span>
                    {day.suggestedDay} · {day.exercises.reduce((n, e) => n + e.sets, 0)} series
                  </span>
                </div>
                <span className="routine-chevron">{open ? '−' : '+'}</span>
              </button>
              {open && (
                <div className="routine-ex-list">
                  {day.exercises.map((ex, i) => (
                    <div key={ex.id} className="routine-ex">
                      <div className="routine-ex-top">
                        <span className="routine-ex-num">{i + 1}</span>
                        <div className="routine-ex-name">
                          <strong>{ex.name}</strong>
                          <span>{ex.muscle}</span>
                        </div>
                      </div>
                      <div className="routine-ex-chips">
                        <span>
                          {ex.sets} × {ex.repMin}–{ex.repMax}
                        </span>
                        <span>RIR {ex.rir}</span>
                        <span>⏱ {formatRest(ex.rest)}</span>
                      </div>
                      <p className="routine-ex-tip">{ex.tip}</p>
                      <p className="routine-ex-alt">Alternativa: {ex.alt}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="section-header">
        <h2>
          <span className="emoji">🧠</span>
          Cómo aplicarla
        </h2>
      </div>
      <div className="principles">
        {PRINCIPLES.map((p) => (
          <div key={p.title} className="principle">
            <span className="principle-icon">{p.icon}</span>
            <div>
              <strong>{p.title}</strong>
              <p>{p.text}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─────────────── Historial ─────────────── */
function HistoryView({ workouts, onDelete, onFreeLog }) {
  if (workouts.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🏋️</div>
        <h3>Sin entrenamientos</h3>
        <p>Empieza el Día A desde "Entrenar" y aquí verás cada sesión con sus pesos.</p>
        <button className="empty-add-btn" onClick={onFreeLog}>
          + Registrar entreno libre
        </button>
      </div>
    );
  }

  return (
    <div className="workout-cards">
      {workouts.map((workout) => {
        const volume = workoutVolume(workout);
        const sets = workout.exercises.reduce((n, ex) => n + getSets(ex).length, 0);
        return (
          <div key={workout.id} className="workout-card">
            <div className="workout-card-header">
              <div className="workout-card-title">
                <span className="w-emoji">{workout.emoji}</span>
                <div>
                  <h3>{workout.muscleGroup}</h3>
                  <span className="w-date">
                    {formatDate(workout.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                    {workout.durationMs ? ` · ${formatDuration(workout.durationMs)}` : ''}
                    {` · ${sets} series`}
                    {volume > 0 ? ` · ${formatKg(volume)}` : ''}
                  </span>
                </div>
              </div>
              <button
                className="workout-delete"
                onClick={() => {
                  if (window.confirm('¿Eliminar este entrenamiento?')) onDelete(workout.id);
                }}
                title="Eliminar"
                aria-label="Eliminar entrenamiento"
              >
                ✕
              </button>
            </div>
            <div className="exercise-list">
              {workout.exercises.map((ex, i) => {
                const exSets = getSets(ex);
                return (
                  <div key={i} className="exercise-item">
                    <span className="exercise-name">{ex.name}</span>
                    <span className="exercise-detail">
                      {exSets.map((s, j) => (
                        <span key={j} className="set-pill">
                          {s.weight ? (
                            <>
                              <span>{s.weight}</span>×{s.reps}
                            </>
                          ) : (
                            <>
                              <span>{s.reps}</span> reps
                            </>
                          )}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────── Progreso ─────────────── */
function ProgressChart({ points, unit }) {
  const [hover, setHover] = useState(null);
  const W = 320;
  const H = 120;
  const pad = { l: 8, r: 8, t: 14, b: 18 };
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i) => pad.l + (points.length === 1 ? (W - pad.l - pad.r) / 2 : (i / (points.length - 1)) * (W - pad.l - pad.r));
  const y = (v) => pad.t + (1 - (v - min) / span) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${H - pad.b} L${x(0).toFixed(1)},${H - pad.b} Z`;
  const active = hover ?? points.length - 1;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    points.forEach((_, i) => {
      if (Math.abs(x(i) - rel) < Math.abs(x(best) - rel)) best = i;
    });
    setHover(best);
  };

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="progress-chart"
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`Evolución: de ${values[0]} a ${values[values.length - 1]} ${unit}`}
      >
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#D42B2E" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D42B2E" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="rgba(255,255,255,0.08)" />
        {points.length > 1 && <path d={area} fill="url(#chartFill)" />}
        <path d={line} fill="none" stroke="#D42B2E" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <line x1={x(active)} x2={x(active)} y1={pad.t - 6} y2={H - pad.b} stroke="rgba(255,255,255,0.15)" strokeDasharray="3 3" />
        <circle cx={x(active)} cy={y(points[active].value)} r="5" fill="#D42B2E" stroke="#2a2a2a" strokeWidth="2" />
        <text x={pad.l} y={H - 4} className="chart-axis">{points[0].label}</text>
        <text x={W - pad.r} y={H - 4} className="chart-axis" textAnchor="end">{points[points.length - 1].label}</text>
      </svg>
      <div className="chart-tooltip">
        <strong>
          {points[active].value} {unit}
        </strong>
        <span>
          {points[active].label} · {points[active].detail}
        </span>
      </div>
    </div>
  );
}

function ProgressView({ workouts }) {
  const [open, setOpen] = useState(null);

  const exercises = useMemo(() => {
    const map = new Map();
    // del más viejo al más nuevo
    [...workouts].reverse().forEach((w) => {
      w.exercises.forEach((ex) => {
        const key = exerciseKey(ex);
        const sets = getSets(ex).filter((s) => Number(s.reps) > 0);
        if (!sets.length) return;
        const top = sets.reduce((a, b) =>
          estimate1RM(+b.weight, +b.reps) > estimate1RM(+a.weight, +a.reps) ? b : a
        );
        const bodyweight = !sets.some((s) => Number(s.weight) > 0);
        const value = bodyweight
          ? Math.max(...sets.map((s) => Number(s.reps)))
          : Math.round(estimate1RM(+top.weight, +top.reps) * 10) / 10;
        if (!map.has(key)) map.set(key, { key, name: ex.name, points: [], bodyweight });
        const entry = map.get(key);
        entry.name = ex.name;
        entry.bodyweight = entry.bodyweight && bodyweight;
        entry.points.push({
          value,
          label: formatDate(w.date),
          detail: bodyweight ? `${value} reps` : `${top.weight} kg × ${top.reps}`,
        });
      });
    });
    return [...map.values()].sort((a, b) => b.points.length - a.points.length);
  }, [workouts]);

  if (exercises.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <h3>Todavía no hay datos</h3>
        <p>Registra tus series con peso y aquí verás cómo sube tu fuerza en cada ejercicio.</p>
      </div>
    );
  }

  return (
    <>
      <p className="progress-hint">
        Fuerza estimada (1RM, fórmula de Epley) de tu mejor serie de cada sesión. Toca un ejercicio para ver la gráfica.
      </p>
      <div className="progress-list">
        {exercises.map((ex) => {
          const first = ex.points[0].value;
          const last = ex.points[ex.points.length - 1].value;
          const diff = Math.round((last - first) * 10) / 10;
          const isOpen = open === ex.key;
          const unit = ex.bodyweight ? 'reps' : 'kg';
          const best = ex.bodyweight ? Math.max(...ex.points.map((p) => p.value)) : Math.round(getBest1RM(workouts, ex.key));
          return (
            <div key={ex.key} className={`progress-item${isOpen ? ' open' : ''}`}>
              <button className="progress-item-head" onClick={() => setOpen(isOpen ? null : ex.key)}>
                <div>
                  <strong>{ex.name}</strong>
                  <span>
                    {ex.points.length} sesion{ex.points.length > 1 ? 'es' : ''} · mejor {best} {unit}
                  </span>
                </div>
                {ex.points.length > 1 && (
                  <span className={`progress-diff${diff > 0 ? ' up' : diff < 0 ? ' down' : ''}`}>
                    {diff > 0 ? '▲' : diff < 0 ? '▼' : '='} {Math.abs(diff)} {unit}
                  </span>
                )}
              </button>
              {isOpen && <ProgressChart points={ex.points} unit={unit} />}
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ─────────────── Resumen al terminar ─────────────── */
function SummaryModal({ summary, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content summary" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="summary-emoji">🔥</div>
        <h2 className="modal-title">¡Entreno completado!</h2>
        <div className="summary-grid">
          <div>
            <strong>{formatDuration(summary.durationMs)}</strong>
            <span>Duración</span>
          </div>
          <div>
            <strong>{summary.sets}</strong>
            <span>Series</span>
          </div>
          <div>
            <strong>{formatKg(summary.volume)}</strong>
            <span>Volumen</span>
          </div>
        </div>
        {summary.prs.length > 0 && (
          <div className="summary-prs">
            <span className="summary-prs-title">🏅 Nuevos récords</span>
            {summary.prs.map((pr) => (
              <div key={pr.name} className="summary-pr">
                <span>{pr.name}</span>
                <strong>
                  {pr.weight} kg × {pr.reps}
                </strong>
              </div>
            ))}
          </div>
        )}
        <button className="modal-submit" onClick={onClose}>
          Listo
        </button>
      </div>
    </div>
  );
}

/* ─────────────── Principal ─────────────── */
export default function GymTracker({ workouts, setWorkouts }) {
  const [tab, setTab] = useState('train');
  const [showModal, setShowModal] = useState(false);
  const [session, setSession] = useLocalStorage('stark_active_session', null);
  const [summary, setSummary] = useState(null);

  const addWorkout = (workout) => setWorkouts((prev) => [workout, ...prev]);
  const deleteWorkout = (id) => setWorkouts((prev) => prev.filter((w) => w.id !== id));

  const startSession = (day) => {
    setSession(buildSession(day, workouts));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishSession = () => {
    const workout = sessionToWorkout(session);
    const prs = [];
    workout.exercises.forEach((ex) => {
      const prevBest = getBest1RM(workouts, exerciseKey(ex));
      const top = ex.sets.reduce((a, b) =>
        estimate1RM(b.weight, b.reps) > estimate1RM(a.weight, a.reps) ? b : a
      );
      if (prevBest > 0 && estimate1RM(top.weight, top.reps) > prevBest) {
        prs.push({ name: ex.name, weight: top.weight, reps: top.reps });
      }
    });
    addWorkout(workout);
    setSession(null);
    setSummary({
      durationMs: workout.durationMs,
      sets: workout.exercises.reduce((n, ex) => n + ex.sets.length, 0),
      volume: workoutVolume(workout),
      prs,
    });
    setTab('train');
  };

  if (session) {
    return (
      <WorkoutSession
        session={session}
        setSession={setSession}
        onFinish={finishSession}
        onDiscard={() => setSession(null)}
      />
    );
  }

  return (
    <>
      <div className="segmented" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? 'active' : ''}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="gym-section" key={tab}>
        {tab === 'train' && (
          <TrainView workouts={workouts} onStart={startSession} onFreeLog={() => setShowModal(true)} />
        )}
        {tab === 'routine' && <RoutineView />}
        {tab === 'history' && (
          <HistoryView workouts={workouts} onDelete={deleteWorkout} onFreeLog={() => setShowModal(true)} />
        )}
        {tab === 'progress' && <ProgressView workouts={workouts} />}
      </div>

      {showModal && <AddWorkoutModal onClose={() => setShowModal(false)} onAdd={addWorkout} />}
      {summary && <SummaryModal summary={summary} onClose={() => setSummary(null)} />}
    </>
  );
}
