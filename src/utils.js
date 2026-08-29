// --- dates -----------------------------------------------------------------

export const pad = (n) => String(n).padStart(2, '0');

export const keyOf = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayKey = () => keyOf(new Date());

export const parseKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

// La semaine commence le lundi.
export const startOfWeek = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

export const weekRangeLabel = (start) => {
  const end = addDays(start, 6);
  const f = (d, withMonth) =>
    withMonth
      ? d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
      : String(d.getDate());
  const sameMonth = start.getMonth() === end.getMonth();
  return `${f(start, !sameMonth)} – ${f(end, true)}`;
};

export const monthLabel = (k) =>
  parseKey(k).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

export const monthKey = (k) => k.slice(0, 7);

export const dayLabel = (k) => {
  const d = parseKey(k);
  const today = todayKey();
  if (k === today) return "Aujourd'hui";
  if (k === keyOf(addDays(new Date(), -1))) return 'Hier';
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
};

// --- mesures ---------------------------------------------------------------

export const num = (v) => {
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export const fmtDuration = (min) => {
  const m = Math.round(min);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${pad(m % 60)}`;
};

// Allure course, en mm:ss par kilomètre.
export const runPace = (min, km) => {
  if (!min || !km) return null;
  const t = (min * 60) / km;
  return `${Math.floor(t / 60)}:${pad(Math.round(t % 60))} /km`;
};

// Allure natation, en mm:ss par 100 m.
export const swimPace = (min, meters) => {
  if (!min || !meters) return null;
  const t = (min * 60) / (meters / 100);
  return `${Math.floor(t / 60)}:${pad(Math.round(t % 60))} /100 m`;
};

// Volume soulevé sur une séance : séries × répétitions × charge.
export const volume = (s) =>
  (s.exercises || []).reduce((t, e) => t + (e.sets || 0) * (e.reps || 0) * (e.weight || 0), 0);

export const fmtKg = (kg) =>
  kg >= 1000 ? `${(kg / 1000).toFixed(1).replace('.', ',')} t` : `${Math.round(kg)} kg`;

// Ligne de résumé affichée dans le journal.
export const summarize = (s) => {
  if (s.sport === 'natation') {
    const bits = [];
    if (s.distance) bits.push(`${s.distance} m`);
    const p = swimPace(s.duration, s.distance);
    if (p) bits.push(p);
    if (s.stroke) bits.push(s.stroke);
    return bits.join('  ·  ');
  }
  if (s.sport === 'course') {
    const bits = [];
    if (s.distance) bits.push(`${String(s.distance).replace('.', ',')} km`);
    const p = runPace(s.duration, s.distance);
    if (p) bits.push(p);
    if (s.elevation) bits.push(`+${s.elevation} m`);
    return bits.join('  ·  ');
  }
  const v = volume(s);
  const bits = [];
  if ((s.exercises || []).length) bits.push(`${s.exercises.length} exercices`);
  if (v) bits.push(fmtKg(v));
  return bits.join('  ·  ');
};

// --- agrégats --------------------------------------------------------------

export const weekTotals = (sessions) => {
  const t = {
    natation: { meters: 0, count: 0 },
    course: { km: 0, count: 0 },
    muscu: { kg: 0, count: 0 },
    minutes: 0,
    count: sessions.length,
  };
  for (const s of sessions) {
    t.minutes += s.duration || 0;
    if (s.sport === 'natation') {
      t.natation.meters += s.distance || 0;
      t.natation.count++;
    } else if (s.sport === 'course') {
      t.course.km += s.distance || 0;
      t.course.count++;
    } else {
      t.muscu.kg += volume(s);
      t.muscu.count++;
    }
  }
  return t;
};

export const computeRecords = (sessions) => {
  const out = [];
  const best = (list, score) =>
    list.length ? list.reduce((a, b) => (score(b) < score(a) ? b : a)) : null;
  const most = (list, score) =>
    list.length ? list.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;

  const swims = sessions.filter((s) => s.sport === 'natation' && s.distance > 0);
  const far = most(swims, (s) => s.distance);
  if (far) out.push({ sport: 'natation', label: 'Plus longue nage', value: `${far.distance} m`, date: far.date });
  const swimPaced = best(
    swims.filter((s) => s.duration > 0 && s.distance >= 200),
    (s) => s.duration / s.distance
  );
  if (swimPaced)
    out.push({
      sport: 'natation',
      label: 'Meilleure allure',
      value: swimPace(swimPaced.duration, swimPaced.distance),
      date: swimPaced.date,
    });

  const runs = sessions.filter((s) => s.sport === 'course' && s.distance > 0);
  const longest = most(runs, (s) => s.distance);
  if (longest)
    out.push({
      sport: 'course',
      label: 'Plus longue sortie',
      value: `${String(longest.distance).replace('.', ',')} km`,
      date: longest.date,
    });
  const runPaced = best(
    runs.filter((s) => s.duration > 0 && s.distance >= 1),
    (s) => s.duration / s.distance
  );
  if (runPaced)
    out.push({
      sport: 'course',
      label: 'Meilleure allure',
      value: runPace(runPaced.duration, runPaced.distance),
      date: runPaced.date,
    });

  const lifts = sessions.filter((s) => s.sport === 'muscu');
  let heaviest = null;
  for (const s of lifts)
    for (const e of s.exercises || [])
      if (e.weight > 0 && (!heaviest || e.weight > heaviest.e.weight)) heaviest = { s, e };
  if (heaviest)
    out.push({
      sport: 'muscu',
      label: `Charge max · ${heaviest.e.name}`,
      value: `${heaviest.e.weight} kg`,
      date: heaviest.s.date,
    });
  const bigVolume = most(lifts.filter((s) => volume(s) > 0), volume);
  if (bigVolume)
    out.push({ sport: 'muscu', label: 'Meilleur volume', value: fmtKg(volume(bigVolume)), date: bigVolume.date });

  return out;
};

export const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
