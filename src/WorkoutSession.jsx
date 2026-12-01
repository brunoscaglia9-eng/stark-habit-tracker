import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getLastPerformance, getSuggestion, formatRest } from './routine';
import { formatDateKey } from './utils';

// Crea una sesión nueva a partir de un día del programa
export function buildSession(day, workouts) {
  return {
    dayId: day.id,
    name: `${day.letter} · ${day.name}`,
    emoji: day.emoji,
    startedAt: Date.now(),
    rest: null,
    exercises: day.exercises.map((ex) => {
      const last = getLastPerformance(workouts, ex.id);
      const suggestion = getSuggestion(ex, last);
      return {
        exId: ex.id,
        name: ex.name,
        muscle: ex.muscle,
        repMin: ex.repMin,
        repMax: ex.repMax,
        rir: ex.rir,
        rest: ex.rest,
        tip: ex.tip,
        alt: ex.alt,
        suggestion,
        last: last ? last.sets.map((s) => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || 0 })) : null,
        sets: Array.from({ length: ex.sets }, () => ({
          weight: suggestion.weight === '' ? '' : String(suggestion.weight),
          reps: '',
          done: false,
        })),
      };
    }),
  };
}

// Convierte la sesión en un entreno guardado (solo series completadas)
export function sessionToWorkout(session) {
  const exercises = session.exercises
    .map((ex) => ({
      exId: ex.exId,
      name: ex.name,
      sets: ex.sets
        .filter((s) => s.done)
        .map((s) => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, done: true })),
    }))
    .filter((ex) => ex.sets.length > 0);

  const now = new Date();
  return {
    id: Date.now().toString(),
    dayId: session.dayId,
    muscleGroup: session.name,
    emoji: session.emoji,
    exercises,
    date: now.toISOString(),
    dateKey: formatDateKey(now),
    durationMs: now.getTime() - session.startedAt,
  };
}

function useTick(active) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function beep(ctxRef) {
  try {
    const ctx = ctxRef.current;
    if (!ctx) return;
    [0, 0.25, 0.5].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
  } catch {
    /* sin audio, no pasa nada */
  }
}

function lastText(last) {
  if (!last) return null;
  return last.map((s) => (s.weight ? `${s.weight}×${s.reps}` : `${s.reps}`)).join(' · ');
}

export default function WorkoutSession({ session, setSession, onFinish, onDiscard }) {
  const now = useTick(true);
  const audioRef = useRef(null);
  const [openTip, setOpenTip] = useState(null);

  const restLeft = session.rest ? Math.ceil((session.rest.endsAt - now) / 1000) : 0;

  // Fin del descanso: vibrar + sonar
  useEffect(() => {
    if (session.rest && restLeft <= 0) {
      navigator.vibrate?.([200, 100, 200]);
      beep(audioRef);
      setSession((s) => (s ? { ...s, rest: null } : s));
    }
  }, [restLeft, session.rest, setSession]);

  // Mantener la pantalla encendida durante el entreno
  useEffect(() => {
    let lock = null;
    const request = async () => {
      try {
        lock = await navigator.wakeLock?.request('screen');
      } catch {
        /* no soportado */
      }
    };
    request();
    const onVisible = () => document.visibilityState === 'visible' && request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release?.();
    };
  }, []);

  const updateExercise = (ei, fn) => {
    setSession((s) => ({
      ...s,
      exercises: s.exercises.map((ex, i) => (i === ei ? fn(ex) : ex)),
    }));
  };

  const updateSet = (ei, si, field, value) => {
    updateExercise(ei, (ex) => {
      const prevValue = ex.sets[si][field];
      return {
        ...ex,
        sets: ex.sets.map((set, i) => {
          if (i === si) return { ...set, [field]: value };
          // El peso se copia a las series siguientes que aún no hiciste
          if (field === 'weight' && i > si && !set.done && (set.weight === '' || set.weight === prevValue)) {
            return { ...set, weight: value };
          }
          return set;
        }),
      };
    });
  };

  const repsPlaceholder = (ex, si) => String(ex.last?.[si]?.reps ?? ex.repMin);
  const weightPlaceholder = (ex, si) =>
    String(ex.last?.[si]?.weight ?? (si > 0 && ex.sets[si - 1].weight !== '' ? ex.sets[si - 1].weight : 0));

  const toggleDone = (ei, si) => {
    if (!audioRef.current) {
      try {
        audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        /* sin audio */
      }
    }
    const ex = session.exercises[ei];
    const set = ex.sets[si];
    const done = !set.done;
    updateExercise(ei, (e) => ({
      ...e,
      sets: e.sets.map((st, i) =>
        i === si
          ? {
              ...st,
              done,
              reps: st.reps === '' && done ? repsPlaceholder(e, si) : st.reps,
              weight: st.weight === '' && done ? weightPlaceholder(e, si) : st.weight,
            }
          : st
      ),
    }));
    if (done) {
      navigator.vibrate?.(30);
      setSession((s) => ({ ...s, rest: { endsAt: Date.now() + ex.rest * 1000, total: ex.rest } }));
    }
  };

  const addSet = (ei) => {
    updateExercise(ei, (ex) => {
      const prev = ex.sets[ex.sets.length - 1];
      return { ...ex, sets: [...ex.sets, { weight: prev ? prev.weight : '', reps: '', done: false }] };
    });
  };

  const removeSet = (ei) => {
    updateExercise(ei, (ex) => (ex.sets.length > 1 ? { ...ex, sets: ex.sets.slice(0, -1) } : ex));
  };

  const adjustRest = (delta) => {
    setSession((s) =>
      s.rest ? { ...s, rest: { ...s.rest, endsAt: Math.max(Date.now(), s.rest.endsAt + delta * 1000) } } : s
    );
  };

  const skipRest = () => setSession((s) => ({ ...s, rest: null }));

  const totalSets = session.exercises.reduce((n, ex) => n + ex.sets.length, 0);
  const doneSets = session.exercises.reduce((n, ex) => n + ex.sets.filter((s) => s.done).length, 0);
  const elapsed = Math.floor((now - session.startedAt) / 1000);
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;

  const handleFinish = () => {
    if (doneSets === 0) {
      if (window.confirm('No completaste ninguna serie. ¿Descartar el entrenamiento?')) onDiscard();
      return;
    }
    if (doneSets < totalSets && !window.confirm(`Te faltan ${totalSets - doneSets} series. ¿Terminar igual?`)) return;
    onFinish();
  };

  const handleDiscard = () => {
    if (window.confirm('¿Descartar este entrenamiento? Se pierde lo registrado.')) onDiscard();
  };

  return (
    <div className="session">
      <div className="session-header">
        <div className="session-title">
          <span className="session-emoji">{session.emoji}</span>
          <div>
            <h2>{session.name}</h2>
            <span className="session-meta">
              ⏱ {formatRest(elapsed)} · {doneSets}/{totalSets} series
            </span>
          </div>
        </div>
        <button className="session-finish" onClick={handleFinish} id="finish-workout">
          Terminar
        </button>
      </div>
      <div className="session-progress">
        <div className="session-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="session-exercises">
        {session.exercises.map((ex, ei) => {
          const exDone = ex.sets.every((s) => s.done);
          return (
            <div key={ex.exId + ei} className={`session-ex${exDone ? ' complete' : ''}`}>
              <div className="session-ex-head">
                <div>
                  <h3>{ex.name}</h3>
                  <div className="session-ex-target">
                    <span>{ex.sets.length} × {ex.repMin}–{ex.repMax}</span>
                    <span>RIR {ex.rir}</span>
                    <span>⏱ {formatRest(ex.rest)}</span>
                  </div>
                </div>
                <button
                  className={`tip-btn${openTip === ei ? ' open' : ''}`}
                  onClick={() => setOpenTip(openTip === ei ? null : ei)}
                  title="Técnica"
                  aria-label="Ver técnica"
                >
                  ?
                </button>
              </div>

              {openTip === ei && (
                <div className="session-tip">
                  <p>{ex.tip}</p>
                  {ex.alt && <p className="session-alt">Alternativa: {ex.alt}</p>}
                </div>
              )}

              <div className={`suggestion suggestion-${ex.suggestion.kind}`}>
                {ex.suggestion.kind === 'up' ? '🚀 ' : ex.suggestion.kind === 'down' ? '↘️ ' : ex.suggestion.kind === 'new' ? '🆕 ' : '🎯 '}
                {ex.suggestion.text}
                {ex.last && <span className="suggestion-last">Última vez: {lastText(ex.last)}</span>}
              </div>

              <div className="set-table">
                <div className="set-row set-row-head">
                  <span>Serie</span>
                  <span>Kg</span>
                  <span>Reps</span>
                  <span />
                </div>
                {ex.sets.map((set, si) => (
                  <div key={si} className={`set-row${set.done ? ' done' : ''}`}>
                    <span className="set-num">{si + 1}</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="0"
                      placeholder={weightPlaceholder(ex, si)}
                      value={set.weight}
                      onChange={(e) => updateSet(ei, si, 'weight', e.target.value)}
                      aria-label={`Peso serie ${si + 1}`}
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      placeholder={repsPlaceholder(ex, si)}
                      value={set.reps}
                      onChange={(e) => updateSet(ei, si, 'reps', e.target.value)}
                      aria-label={`Reps serie ${si + 1}`}
                    />
                    <button
                      className={`set-check${set.done ? ' checked' : ''}`}
                      onClick={() => toggleDone(ei, si)}
                      aria-label={set.done ? 'Desmarcar serie' : 'Completar serie'}
                    >
                      ✓
                    </button>
                  </div>
                ))}
              </div>
              <div className="set-actions">
                <button onClick={() => addSet(ei)}>+ Serie</button>
                {ex.sets.length > 1 && <button onClick={() => removeSet(ei)}>− Serie</button>}
              </div>
            </div>
          );
        })}
      </div>

      <button className="modal-cancel session-discard" onClick={handleDiscard}>
        Descartar entrenamiento
      </button>

      {session.rest && restLeft > 0 && createPortal(
        <div className="rest-bar" role="timer" aria-live="polite">
          <div
            className="rest-bar-fill"
            style={{ width: `${Math.min(100, (restLeft / session.rest.total) * 100)}%` }}
          />
          <div className="rest-bar-content">
            <div>
              <span className="rest-label">Descanso</span>
              <span className="rest-time">{formatRest(restLeft)}</span>
            </div>
            <div className="rest-actions">
              <button onClick={() => adjustRest(-15)}>−15</button>
              <button onClick={() => adjustRest(15)}>+15</button>
              <button className="rest-skip" onClick={skipRest}>Saltar</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
