// ══════════════════════════════════════════════════════
// Programa: Upper · Lower · Full Body (3 días/semana)
//
// Basado en evidencia:
// - Cada músculo se entrena 2 veces por semana (Schoenfeld et al. 2016, 2019).
// - ~9-12 series efectivas por músculo y semana: la mayor parte del
//   beneficio de la curva dosis-respuesta (Pelland et al. 2024).
// - Series cerca del fallo: 0-3 repeticiones en reserva (Robinson et al. 2023).
// - Ejercicios que cargan el músculo estirado (curl inclinado, extensión
//   sobre la cabeza, curl femoral sentado, peso muerto rumano).
// - Progresión doble: al completar todas las series en el tope del rango,
//   sube el peso.
// ══════════════════════════════════════════════════════

export const PROGRAM = {
  id: 'ulf-3d',
  name: 'Upper · Lower · Full Body',
  description:
    '3 días no consecutivos (ej: lunes, miércoles y viernes). Cada músculo se entrena 2 veces por semana con 9-12 series semanales.',
  days: [
    {
      id: 'upper',
      letter: 'A',
      name: 'Upper',
      subtitle: 'Torso: pecho, espalda, hombros y brazos',
      emoji: '💪',
      suggestedDay: 'Lunes',
      exercises: [
        {
          id: 'bench-press',
          name: 'Press banca con barra',
          muscle: 'Pecho',
          sets: 3, repMin: 6, repMax: 8, rir: '1-2', rest: 180, increment: 2.5,
          tip: 'Escápulas juntas y abajo, pies firmes. Baja controlado hasta tocar el pecho. Haz 2-3 series de calentamiento antes.',
          alt: 'Press en máquina o con mancuernas',
        },
        {
          id: 'barbell-row',
          name: 'Remo con barra',
          muscle: 'Espalda',
          sets: 3, repMin: 6, repMax: 10, rir: '1-2', rest: 150, increment: 2.5,
          tip: 'Torso a ~45°, espalda neutra. Lleva la barra al ombligo y estira bien los brazos abajo.',
          alt: 'Remo con pecho apoyado (T-bar o máquina)',
        },
        {
          id: 'incline-db-press',
          name: 'Press inclinado con mancuernas',
          muscle: 'Pecho superior',
          sets: 3, repMin: 8, repMax: 12, rir: '1-2', rest: 120, increment: 2,
          tip: 'Banco a 30°. Baja profundo para estirar el pecho, sin rebotar.',
          alt: 'Press inclinado en máquina o Smith',
        },
        {
          id: 'lat-pulldown',
          name: 'Jalón al pecho',
          muscle: 'Espalda (dorsales)',
          sets: 3, repMin: 8, repMax: 12, rir: '1-2', rest: 120, increment: 2.5,
          tip: 'Agarre a la anchura de hombros o neutro. Arriba deja que los dorsales se estiren del todo.',
          alt: 'Dominadas asistidas',
        },
        {
          id: 'lateral-raise',
          name: 'Elevaciones laterales',
          muscle: 'Hombro lateral',
          sets: 3, repMin: 12, repMax: 20, rir: '0-1', rest: 90, increment: 1,
          tip: 'Polea o mancuernas. Sube hasta la altura de los hombros, codos un poco flexionados y sin balanceo.',
          alt: 'Elevación lateral en máquina',
        },
        {
          id: 'incline-curl',
          name: 'Curl inclinado con mancuernas',
          muscle: 'Bíceps',
          sets: 2, repMin: 10, repMax: 15, rir: '0-1', rest: 90, increment: 1,
          tip: 'Banco a 45-60°, brazos colgando detrás del cuerpo: estira mucho el bíceps.',
          alt: 'Curl bayesiano en polea',
        },
        {
          id: 'overhead-triceps',
          name: 'Extensión de tríceps sobre la cabeza (polea)',
          muscle: 'Tríceps',
          sets: 2, repMin: 10, repMax: 15, rir: '0-1', rest: 90, increment: 2.5,
          tip: 'De espaldas a la polea, codos arriba. Estirar la cabeza larga del tríceps da más crecimiento.',
          alt: 'Press francés con barra Z',
        },
      ],
    },
    {
      id: 'lower',
      letter: 'B',
      name: 'Lower',
      subtitle: 'Piernas: cuádriceps, femorales, glúteos, gemelos y core',
      emoji: '🦵',
      suggestedDay: 'Miércoles',
      exercises: [
        {
          id: 'squat',
          name: 'Sentadilla con barra',
          muscle: 'Cuádriceps / glúteos',
          sets: 3, repMin: 5, repMax: 8, rir: '1-2', rest: 180, increment: 2.5,
          tip: 'Baja como mínimo hasta la paralela con la espalda neutra. Haz 2-3 series de calentamiento antes.',
          alt: 'Sentadilla hack o en Smith',
        },
        {
          id: 'rdl',
          name: 'Peso muerto rumano',
          muscle: 'Femorales / glúteos',
          sets: 3, repMin: 6, repMax: 10, rir: '1-2', rest: 150, increment: 2.5,
          tip: 'Cadera atrás, rodillas un poco flexionadas, barra pegada a las piernas. Baja hasta sentir el estiramiento del femoral.',
          alt: 'Peso muerto rumano con mancuernas',
        },
        {
          id: 'leg-press',
          name: 'Prensa de piernas',
          muscle: 'Cuádriceps',
          sets: 3, repMin: 10, repMax: 15, rir: '1-2', rest: 120, increment: 5,
          tip: 'Rango completo sin despegar la zona lumbar del respaldo.',
          alt: 'Sentadilla goblet',
        },
        {
          id: 'seated-leg-curl',
          name: 'Curl femoral sentado',
          muscle: 'Femorales',
          sets: 3, repMin: 10, repMax: 15, rir: '0-1', rest: 90, increment: 2.5,
          tip: 'Sentado estira más el femoral que acostado, así que da más crecimiento. Inclina el torso hacia adelante.',
          alt: 'Curl femoral acostado',
        },
        {
          id: 'standing-calf',
          name: 'Elevación de talones de pie',
          muscle: 'Gemelos',
          sets: 3, repMin: 10, repMax: 15, rir: '0-1', rest: 90, increment: 5,
          tip: 'Pausa de 1-2 s abajo con el gemelo bien estirado. Nada de rebotes.',
          alt: 'Gemelos en prensa',
        },
        {
          id: 'cable-crunch',
          name: 'Crunch en polea',
          muscle: 'Abdomen',
          sets: 3, repMin: 10, repMax: 15, rir: '1-2', rest: 60, increment: 2.5,
          tip: 'Lleva el pecho hacia la pelvis flexionando la columna, sin tirar con los brazos.',
          alt: 'Elevación de piernas colgado',
        },
      ],
    },
    {
      id: 'full',
      letter: 'C',
      name: 'Full Body',
      subtitle: 'Cuerpo completo con variantes distintas',
      emoji: '🏆',
      suggestedDay: 'Viernes',
      exercises: [
        {
          id: 'db-shoulder-press',
          name: 'Press militar con mancuernas',
          muscle: 'Hombros',
          sets: 3, repMin: 6, repMax: 10, rir: '1-2', rest: 150, increment: 2,
          tip: 'Sentado con respaldo, abdomen firme. Baja hasta la altura de las orejas.',
          alt: 'Press militar con barra o en máquina',
        },
        {
          id: 'pull-up',
          name: 'Dominadas',
          muscle: 'Espalda (dorsales)',
          sets: 3, repMin: 6, repMax: 10, rir: '1-2', rest: 150, increment: 2.5,
          tip: 'Peso = lastre extra (0 = peso corporal). Si todavía no te salen 6, haz jalón o dominada asistida.',
          alt: 'Jalón al pecho agarre neutro',
        },
        {
          id: 'bulgarian-split-squat',
          name: 'Sentadilla búlgara',
          muscle: 'Cuádriceps / glúteos',
          sets: 3, repMin: 8, repMax: 12, rir: '1-2', rest: 120, increment: 2,
          tip: 'Peso = cada mancuerna. Reps por pierna. Torso un poco inclinado para más glúteo.',
          alt: 'Zancadas caminando',
        },
        {
          id: 'machine-chest-press',
          name: 'Press de pecho en máquina',
          muscle: 'Pecho',
          sets: 3, repMin: 8, repMax: 12, rir: '0-1', rest: 120, increment: 2.5,
          tip: 'La máquina permite acercarte más al fallo con seguridad. Estira bien atrás.',
          alt: 'Fondos en paralelas',
        },
        {
          id: 'lying-leg-curl',
          name: 'Curl femoral acostado',
          muscle: 'Femorales',
          sets: 2, repMin: 10, repMax: 15, rir: '0-1', rest: 90, increment: 2.5,
          tip: 'Cadera pegada al banco, baja controlado.',
          alt: 'Curl nórdico asistido',
        },
        {
          id: 'cable-lateral-raise',
          name: 'Elevación lateral en polea',
          muscle: 'Hombro lateral',
          sets: 3, repMin: 12, repMax: 20, rir: '0-1', rest: 60, increment: 1,
          tip: 'La polea mantiene la tensión abajo, donde la mancuerna no la da. Hazla a una mano.',
          alt: 'Elevaciones laterales con mancuernas',
        },
        {
          id: 'cable-curl',
          name: 'Curl de bíceps en polea',
          muscle: 'Bíceps',
          sets: 2, repMin: 10, repMax: 15, rir: '0-1', rest: 60, increment: 2.5,
          tip: 'Puedes hacerlo en superserie con el ejercicio siguiente para ahorrar tiempo.',
          alt: 'Curl con barra',
        },
        {
          id: 'triceps-pushdown',
          name: 'Extensión de tríceps en polea (cuerda)',
          muscle: 'Tríceps',
          sets: 2, repMin: 10, repMax: 15, rir: '0-1', rest: 60, increment: 2.5,
          tip: 'Codos pegados al cuerpo, abre la cuerda abajo.',
          alt: 'Fondos en banco',
        },
      ],
    },
  ],
};

export const PRINCIPLES = [
  {
    icon: '📈',
    title: 'Progresión doble',
    text: 'Cuando completes TODAS las series en el tope del rango de reps, sube el peso la próxima vez. La app te lo sugiere sola.',
  },
  {
    icon: '🎯',
    title: 'Cerca del fallo (RIR)',
    text: 'RIR = repeticiones en reserva. "RIR 1-2" significa terminar la serie cuando te quedan 1-2 reps. Las primeras 2 semanas usa RIR 2-3 mientras aprendes la técnica.',
  },
  {
    icon: '⏱️',
    title: 'Descansos completos',
    text: 'Entre 2 y 3 min en los compuestos, entre 1 y 1,5 min en los aislamientos. Descansar poco te hace perder reps en las series siguientes.',
  },
  {
    icon: '🔁',
    title: 'Frecuencia 2×',
    text: 'Con Upper, Lower y Full Body cada músculo recibe estímulo 2 veces por semana. Deja un día de descanso entre sesiones.',
  },
  {
    icon: '🛌',
    title: 'Descarga',
    text: 'Cada 6-8 semanas, o si te estancas 2 sesiones seguidas, haz una semana con la mitad de series y el mismo peso.',
  },
  {
    icon: '🍗',
    title: 'Fuera del gym',
    text: 'Proteína 1,6-2,2 g/kg al día, dormir 7-9 h. Sin esto, ninguna rutina funciona.',
  },
];

export function getDay(dayId) {
  return PROGRAM.days.find((d) => d.id === dayId) || null;
}

// Rota A → B → C según el último entreno de la rutina
export function getNextDay(workouts) {
  const last = workouts.find((w) => w.dayId && getDay(w.dayId));
  if (!last) return PROGRAM.days[0];
  const idx = PROGRAM.days.findIndex((d) => d.id === last.dayId);
  return PROGRAM.days[(idx + 1) % PROGRAM.days.length];
}

export function exerciseKey(ex) {
  return ex.exId || (ex.name || '').trim().toLowerCase();
}

// Normaliza ejercicios viejos ({ sets: 3, reps: 10 }) al formato nuevo ({ sets: [...] })
export function getSets(ex) {
  if (Array.isArray(ex.sets)) return ex.sets;
  const n = Number(ex.sets) || 0;
  return Array.from({ length: n }, () => ({ weight: Number(ex.weight) || 0, reps: Number(ex.reps) || 0, done: true }));
}

export function estimate1RM(weight, reps) {
  if (!weight || !reps) return 0;
  return weight * (1 + reps / 30); // Epley
}

export function workoutVolume(workout) {
  return workout.exercises.reduce(
    (sum, ex) => sum + getSets(ex).reduce((s, set) => s + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0),
    0
  );
}

// Última vez que se hizo un ejercicio (workouts ordenados del más nuevo al más viejo)
export function getLastPerformance(workouts, key) {
  for (const w of workouts) {
    const ex = w.exercises.find((e) => exerciseKey(e) === key);
    if (ex) {
      const sets = getSets(ex).filter((s) => s.done !== false && Number(s.reps) > 0);
      if (sets.length) return { date: w.date, sets };
    }
  }
  return null;
}

export function getBest1RM(workouts, key) {
  let best = 0;
  for (const w of workouts) {
    for (const ex of w.exercises) {
      if (exerciseKey(ex) !== key) continue;
      for (const s of getSets(ex)) {
        best = Math.max(best, estimate1RM(Number(s.weight), Number(s.reps)));
      }
    }
  }
  return best;
}

const round = (n) => Math.round(n * 4) / 4;

// Sugerencia de progresión doble
export function getSuggestion(exercise, last) {
  if (!last) {
    return {
      weight: '',
      kind: 'new',
      text: `Primera vez: elige un peso con el que llegues a ${exercise.repMin}-${exercise.repMax} reps dejando ${exercise.rir} en reserva.`,
    };
  }
  const top = Math.max(...last.sets.map((s) => Number(s.weight) || 0));
  const working = last.sets.filter((s) => (Number(s.weight) || 0) === top);
  const allAtTop = working.length >= exercise.sets && working.every((s) => Number(s.reps) >= exercise.repMax);
  const allBelow = working.every((s) => Number(s.reps) < exercise.repMin);

  if (allAtTop) {
    const next = round(top + exercise.increment);
    return { weight: next, kind: 'up', text: `¡Llegaste al tope del rango! Sube a ${next} kg.` };
  }
  if (allBelow && top > 0) {
    const next = round(top * 0.9);
    return { weight: next, kind: 'down', text: `Te quedaste debajo de ${exercise.repMin} reps. Prueba con ${next} kg.` };
  }
  if (top === 0) {
    return { weight: 0, kind: 'keep', text: `Suma reps hasta llegar a ${exercise.repMax} en todas las series; después agrega lastre.` };
  }
  return { weight: top, kind: 'keep', text: `Mantén ${top} kg y suma reps hasta llegar a ${exercise.repMax} en todas las series.` };
}

export function formatRest(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
