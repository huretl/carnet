import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Pressable, StatusBar, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import WeekScreen from './src/screens/WeekScreen';
import JournalScreen from './src/screens/JournalScreen';
import SessionForm from './src/screens/SessionForm';
import { loadSessions, saveSessions } from './src/storage';
import { C, COND } from './src/theme';

const TOP = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

export default function App() {
  const [sessions, setSessions] = useState([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('semaine');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    loadSessions().then((list) => {
      setSessions(list);
      setReady(true);
    });
  }, []);

  const commit = useCallback((next) => {
    setSessions(next);
    saveSessions(next);
  }, []);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openExisting = (s) => {
    setEditing(s);
    setFormOpen(true);
  };

  const handleSave = (session) => {
    const exists = sessions.some((s) => s.id === session.id);
    commit(exists ? sessions.map((s) => (s.id === session.id ? session : s)) : [session, ...sessions]);
    setFormOpen(false);
  };

  const handleDelete = (id) => {
    commit(sessions.filter((s) => s.id !== id));
    setFormOpen(false);
  };

  return (
    <View style={styles.app}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={{ height: TOP }} />

      <View style={styles.body}>
        {!ready ? (
          <View style={styles.loading}>
            <ActivityIndicator color={C.dim} />
          </View>
        ) : tab === 'semaine' ? (
          <WeekScreen sessions={sessions} />
        ) : (
          <JournalScreen sessions={sessions} onOpen={openExisting} />
        )}
      </View>

      <View style={styles.tabs}>
        <Tab label="Semaine" active={tab === 'semaine'} onPress={() => setTab('semaine')} />
        <Pressable onPress={openNew} style={styles.add} android_ripple={{ color: C.line, borderless: true }}>
          <Text style={styles.addText}>+</Text>
        </Pressable>
        <Tab label="Journal" active={tab === 'journal'} onPress={() => setTab('journal')} />
      </View>

      <SessionForm
        visible={formOpen}
        initial={editing}
        onSave={handleSave}
        onDelete={handleDelete}
        onClose={() => setFormOpen(false)}
      />
    </View>
  );
}

function Tab({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.tab} android_ripple={{ color: C.line }}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
      <View style={[styles.tabMark, active && styles.tabMarkActive]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  body: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: C.line,
    backgroundColor: C.bg,
    paddingBottom: 10,
    paddingTop: 10,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  tabText: {
    fontFamily: COND,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: C.faint,
  },
  tabTextActive: { color: C.text },
  tabMark: { width: 4, height: 4, borderRadius: 2, marginTop: 6, backgroundColor: 'transparent' },
  tabMarkActive: { backgroundColor: C.text },
  add: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  addText: { fontSize: 30, lineHeight: 34, color: C.text, marginTop: -2 },
});
