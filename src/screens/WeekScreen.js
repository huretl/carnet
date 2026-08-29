import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import WeekDial from '../components/WeekDial';
import { Label } from '../components/UI';
import { C, MONO, COND, SANS, SPORTS } from '../theme';
import {
  startOfWeek,
  addDays,
  keyOf,
  weekRangeLabel,
  weekTotals,
  computeRecords,
  fmtKg,
  dayLabel,
} from '../utils';

export default function WeekScreen({ sessions }) {
  const week = useMemo(() => {
    const start = startOfWeek();
    const days = Array.from({ length: 7 }, (_, i) => keyOf(addDays(start, i)));
    const byDay = days.map((k) => sessions.filter((s) => s.date === k));
    const inWeek = byDay.flat();
    return { start, byDay, inWeek, totals: weekTotals(inWeek) };
  }, [sessions]);

  const records = useMemo(() => computeRecords(sessions), [sessions]);
  const todayIndex = (new Date().getDay() + 6) % 7;
  const t = week.totals;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Carnet</Text>
      <Text style={styles.week}>{weekRangeLabel(week.start)}</Text>

      <View style={styles.dial}>
        <WeekDial
          byDay={week.byDay}
          minutes={Math.round(t.minutes)}
          count={t.count}
          todayIndex={todayIndex}
        />
      </View>

      {t.count === 0 ? (
        <Text style={styles.empty}>
          Rien encore cette semaine. Appuie sur + pour noter ta première séance.
        </Text>
      ) : null}

      <View style={styles.row}>
        <Tile
          sport="natation"
          value={t.natation.meters ? `${t.natation.meters}` : '—'}
          unit={t.natation.meters ? 'm' : ''}
          count={t.natation.count}
        />
        <Tile
          sport="course"
          value={t.course.km ? String(Math.round(t.course.km * 10) / 10).replace('.', ',') : '—'}
          unit={t.course.km ? 'km' : ''}
          count={t.course.count}
        />
        <Tile
          sport="muscu"
          value={t.muscu.kg ? fmtKg(t.muscu.kg).split(' ')[0] : '—'}
          unit={t.muscu.kg ? fmtKg(t.muscu.kg).split(' ')[1] : ''}
          count={t.muscu.count}
        />
      </View>

      {records.length ? (
        <View style={styles.records}>
          <Label>Records</Label>
          {records.map((r, i) => (
            <View key={i} style={styles.record}>
              <View style={[styles.bullet, { backgroundColor: SPORTS[r.sport].color }]} />
              <View style={styles.recordText}>
                <Text style={styles.recordLabel} numberOfLines={1}>
                  {r.label}
                </Text>
                <Text style={styles.recordDate}>{dayLabel(r.date)}</Text>
              </View>
              <Text style={styles.recordValue}>{r.value}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function Tile({ sport, value, unit, count }) {
  const s = SPORTS[sport];
  return (
    <View style={styles.tile}>
      <View style={[styles.tileBar, { backgroundColor: s.color }]} />
      <Text style={styles.tileLabel}>{s.label}</Text>
      <View style={styles.tileValueRow}>
        <Text style={styles.tileValue}>{value}</Text>
        {unit ? <Text style={styles.tileUnit}>{unit}</Text> : null}
      </View>
      <Text style={styles.tileCount}>{count === 0 ? '—' : `${count} séance${count > 1 ? 's' : ''}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontFamily: COND, fontSize: 26, letterSpacing: 4, textTransform: 'uppercase', color: C.text },
  week: { fontFamily: SANS, fontSize: 14, color: C.dim, marginTop: 2 },
  dial: { marginTop: 22, marginBottom: 8 },
  empty: {
    fontFamily: SANS,
    fontSize: 14,
    color: C.dim,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 4,
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 18 },
  tile: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: C.line,
  },
  tileBar: { width: 22, height: 3, borderRadius: 2, marginBottom: 10 },
  tileLabel: { fontFamily: COND, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', color: C.dim },
  tileValueRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 4 },
  tileValue: { fontFamily: MONO, fontSize: 22, color: C.text },
  tileUnit: { fontFamily: COND, fontSize: 12, color: C.dim, marginLeft: 3 },
  tileCount: { fontFamily: COND, fontSize: 11, color: C.faint, marginTop: 6 },
  records: { marginTop: 30 },
  record: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  bullet: { width: 6, height: 6, borderRadius: 3, marginRight: 12 },
  recordText: { flex: 1 },
  recordLabel: { fontFamily: SANS, fontSize: 14, color: C.text },
  recordDate: { fontFamily: COND, fontSize: 12, color: C.faint, marginTop: 2 },
  recordValue: { fontFamily: MONO, fontSize: 16, color: C.text, marginLeft: 10 },
});
