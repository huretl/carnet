import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { C, MONO, COND, SANS, SPORTS, SPORT_KEYS } from '../theme';
import { summarize, fmtDuration, dayLabel, monthKey, monthLabel } from '../utils';

export default function JournalScreen({ sessions, onOpen }) {
  const [filter, setFilter] = useState('tout');

  const groups = useMemo(() => {
    const list = sessions
      .filter((s) => filter === 'tout' || s.sport === filter)
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const map = new Map();
    for (const s of list) {
      const k = monthKey(s.date);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(s);
    }
    return [...map.entries()];
  }, [sessions, filter]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.title}>Journal</Text>
        <View style={styles.filters}>
          {['tout', ...SPORT_KEYS].map((k) => {
            const on = filter === k;
            const color = k === 'tout' ? C.text : SPORTS[k].color;
            return (
              <Pressable
                key={k}
                onPress={() => setFilter(k)}
                android_ripple={{ color: C.line }}
                style={[styles.chip, on && { borderColor: color, backgroundColor: color + '1F' }]}
              >
                <Text style={[styles.chipText, on && { color }]}>
                  {k === 'tout' ? 'Tout' : SPORTS[k].label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {groups.length === 0 ? (
          <Text style={styles.empty}>
            Aucune séance ici pour l'instant. Celles que tu enregistres apparaîtront dans ce journal.
          </Text>
        ) : null}

        {groups.map(([key, list]) => (
          <View key={key} style={styles.group}>
            <Text style={styles.month}>{monthLabel(list[0].date)}</Text>
            {list.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => onOpen(s)}
                android_ripple={{ color: C.line }}
                style={styles.item}
              >
                <View style={[styles.rule, { backgroundColor: SPORTS[s.sport].color }]} />
                <View style={styles.itemBody}>
                  <View style={styles.itemTop}>
                    <Text style={styles.itemSport}>{SPORTS[s.sport].label}</Text>
                    <Text style={styles.itemDate}>{dayLabel(s.date)}</Text>
                  </View>
                  <Text style={styles.itemMetrics} numberOfLines={1}>
                    {summarize(s) || 'Séance enregistrée'}
                  </Text>
                  {s.notes ? (
                    <Text style={styles.itemNotes} numberOfLines={1}>
                      {s.notes}
                    </Text>
                  ) : null}
                </View>
                {s.duration ? <Text style={styles.itemDuration}>{fmtDuration(s.duration)}</Text> : null}
              </Pressable>
            ))}
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontFamily: COND, fontSize: 26, letterSpacing: 4, textTransform: 'uppercase', color: C.text },
  filters: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.surface,
  },
  chipText: { fontFamily: COND, fontSize: 13, color: C.dim, letterSpacing: 0.4 },
  content: { paddingHorizontal: 20 },
  empty: { fontFamily: SANS, fontSize: 14, color: C.dim, lineHeight: 21, marginTop: 24 },
  group: { marginTop: 18 },
  month: {
    fontFamily: COND,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: C.faint,
    marginBottom: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    padding: 12,
    marginBottom: 8,
  },
  rule: { width: 3, alignSelf: 'stretch', borderRadius: 2, marginRight: 12 },
  itemBody: { flex: 1 },
  itemTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  itemSport: { fontFamily: COND, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: C.dim },
  itemDate: { fontFamily: COND, fontSize: 12, color: C.faint },
  itemMetrics: { fontFamily: MONO, fontSize: 15, color: C.text, marginTop: 3 },
  itemNotes: { fontFamily: SANS, fontSize: 13, color: C.faint, marginTop: 3 },
  itemDuration: { fontFamily: MONO, fontSize: 13, color: C.dim, marginLeft: 10 },
});
