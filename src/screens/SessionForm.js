import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Field, Label, Segmented, Dots, Divider } from '../components/UI';
import { C, MONO, COND, SANS, SPORTS, SPORT_KEYS } from '../theme';
import { keyOf, parseKey, dayLabel, todayKey, num, runPace, swimPace, fmtKg, newId } from '../utils';

const STROKES = ['Crawl', 'Brasse', 'Dos', 'Papillon', 'Mixte'];
const POOLS = [
  { key: '25', label: '25 m' },
  { key: '50', label: '50 m' },
  { key: 'ouverte', label: 'Eau libre' },
];
const RUN_KINDS = ['Endurance', 'Fractionné', 'Sortie longue', 'Trail', 'Compétition'];

const emptyExercise = () => ({ name: '', sets: '', reps: '', weight: '' });

const blank = (sport = 'natation') => ({
  id: null,
  sport,
  date: todayKey(),
  duration: '',
  distance: '',
  pool: '25',
  stroke: 'Crawl',
  kind: 'Endurance',
  elevation: '',
  exercises: [emptyExercise()],
  feel: 3,
  notes: '',
});

const toForm = (s) =>
  !s
    ? blank()
    : {
        ...blank(s.sport),
        ...s,
        duration: s.duration ? String(s.duration) : '',
        distance: s.distance ? String(s.distance) : '',
        elevation: s.elevation ? String(s.elevation) : '',
        exercises:
          (s.exercises || []).length
            ? s.exercises.map((e) => ({
                name: e.name || '',
                sets: e.sets ? String(e.sets) : '',
                reps: e.reps ? String(e.reps) : '',
                weight: e.weight ? String(e.weight) : '',
              }))
            : [emptyExercise()],
      };

export default function SessionForm({ visible, initial, onSave, onDelete, onClose }) {
  const [f, setF] = useState(blank());
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setF(toForm(initial));
      setShowPicker(false);
    }
  }, [visible, initial]);

  const set = (k) => (v) => setF((prev) => ({ ...prev, [k]: v }));
  const accent = SPORTS[f.sport].color;
  const editing = Boolean(f.id);

  const setExercise = (i, k, v) =>
    setF((prev) => {
      const ex = prev.exercises.slice();
      ex[i] = { ...ex[i], [k]: v };
      return { ...prev, exercises: ex };
    });

  const addExercise = () => setF((prev) => ({ ...prev, exercises: [...prev.exercises, emptyExercise()] }));

  const removeExercise = (i) =>
    setF((prev) => {
      const ex = prev.exercises.filter((_, j) => j !== i);
      return { ...prev, exercises: ex.length ? ex : [emptyExercise()] };
    });

  const save = () => {
    const duration = num(f.duration);
    const distance = num(f.distance);
    const exercises = f.exercises
      .filter((e) => e.name.trim())
      .map((e) => ({
        name: e.name.trim(),
        sets: num(e.sets),
        reps: num(e.reps),
        weight: num(e.weight),
      }));

    if (f.sport === 'muscu' ? !exercises.length && !duration : !distance && !duration) {
      Alert.alert(
        'Séance incomplète',
        f.sport === 'muscu'
          ? 'Ajoute au moins un exercice ou une durée.'
          : 'Renseigne au moins une distance ou une durée.'
      );
      return;
    }

    onSave({
      id: f.id || newId(),
      sport: f.sport,
      date: f.date,
      duration,
      distance,
      pool: f.pool,
      stroke: f.stroke,
      kind: f.kind,
      elevation: num(f.elevation),
      exercises,
      feel: f.feel,
      notes: f.notes.trim(),
    });
  };

  const confirmDelete = () =>
    Alert.alert('Supprimer cette séance ?', 'Elle disparaîtra définitivement du journal.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => onDelete(f.id) },
    ]);

  const livePace =
    f.sport === 'course'
      ? runPace(num(f.duration), num(f.distance))
      : f.sport === 'natation'
      ? swimPace(num(f.duration), num(f.distance))
      : null;

  const liveVolume =
    f.sport === 'muscu'
      ? f.exercises.reduce((t, e) => t + num(e.sets) * num(e.reps) * num(e.weight), 0)
      : 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent={false}>
      <View style={styles.screen}>
        <View style={styles.bar}>
          <Pressable onPress={onClose} hitSlop={12} android_ripple={{ color: C.line, borderless: true }}>
            <Text style={styles.close}>Fermer</Text>
          </Pressable>
          <Text style={styles.barTitle}>{editing ? 'Modifier' : 'Nouvelle séance'}</Text>
          <Pressable onPress={save} hitSlop={12} android_ripple={{ color: C.line, borderless: true }}>
            <Text style={[styles.save, { color: accent }]}>Enregistrer</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Label>Discipline</Label>
          <Segmented
            options={SPORT_KEYS.map((k) => ({ key: k, label: SPORTS[k].label }))}
            value={f.sport}
            onChange={(k) => setF((prev) => ({ ...prev, sport: k }))}
            accent={accent}
          />

          <View style={{ height: 22 }} />

          <Label>Date</Label>
          <Pressable onPress={() => setShowPicker(true)} style={styles.dateBtn} android_ripple={{ color: C.line }}>
            <Text style={styles.dateText}>{dayLabel(f.date)}</Text>
            <Text style={styles.dateHint}>modifier</Text>
          </Pressable>
          {showPicker && (
            <DateTimePicker
              value={parseKey(f.date)}
              mode="date"
              display="calendar"
              maximumDate={new Date()}
              onChange={(e, d) => {
                setShowPicker(false);
                if (d) set('date')(keyOf(d));
              }}
            />
          )}

          <Divider />

          {f.sport === 'natation' && (
            <>
              <Field label="Distance" value={f.distance} onChangeText={set('distance')} unit="m" numeric placeholder="1500" />
              <Field label="Durée" value={f.duration} onChangeText={set('duration')} unit="min" numeric placeholder="45" />
              <View style={{ marginBottom: 18 }}>
                <Label>Bassin</Label>
                <Segmented options={POOLS} value={f.pool} onChange={set('pool')} accent={accent} />
              </View>
              <View style={{ marginBottom: 18 }}>
                <Label>Nage principale</Label>
                <Segmented options={STROKES} value={f.stroke} onChange={set('stroke')} accent={accent} />
              </View>
            </>
          )}

          {f.sport === 'course' && (
            <>
              <Field label="Distance" value={f.distance} onChangeText={set('distance')} unit="km" numeric placeholder="10" />
              <Field label="Durée" value={f.duration} onChangeText={set('duration')} unit="min" numeric placeholder="52" />
              <Field label="Dénivelé positif" value={f.elevation} onChangeText={set('elevation')} unit="m" numeric placeholder="0" />
              <View style={{ marginBottom: 18 }}>
                <Label>Type de sortie</Label>
                <Segmented options={RUN_KINDS} value={f.kind} onChange={set('kind')} accent={accent} />
              </View>
            </>
          )}

          {f.sport === 'muscu' && (
            <>
              <Field label="Durée" value={f.duration} onChangeText={set('duration')} unit="min" numeric placeholder="60" />
              <Label>Exercices</Label>
              {f.exercises.map((e, i) => (
                <View key={i} style={styles.exercise}>
                  <View style={styles.exerciseTop}>
                    <TextInput
                      value={e.name}
                      onChangeText={(v) => setExercise(i, 'name', v)}
                      placeholder="Développé couché"
                      placeholderTextColor={C.faint}
                      selectionColor={accent}
                      style={styles.exerciseName}
                    />
                    <Pressable onPress={() => removeExercise(i)} hitSlop={10}>
                      <Text style={styles.remove}>✕</Text>
                    </Pressable>
                  </View>
                  <View style={styles.exerciseRow}>
                    <MiniField label="Séries" value={e.sets} onChangeText={(v) => setExercise(i, 'sets', v)} accent={accent} />
                    <MiniField label="Reps" value={e.reps} onChangeText={(v) => setExercise(i, 'reps', v)} accent={accent} />
                    <MiniField label="Charge" unit="kg" value={e.weight} onChangeText={(v) => setExercise(i, 'weight', v)} accent={accent} />
                  </View>
                </View>
              ))}
              <Pressable onPress={addExercise} style={styles.addExercise} android_ripple={{ color: C.line }}>
                <Text style={[styles.addExerciseText, { color: accent }]}>+ Ajouter un exercice</Text>
              </Pressable>
            </>
          )}

          {livePace || liveVolume ? (
            <View style={[styles.live, { borderColor: accent + '55' }]}>
              <Text style={styles.liveLabel}>{f.sport === 'muscu' ? 'Volume soulevé' : 'Allure'}</Text>
              <Text style={[styles.liveValue, { color: accent }]}>
                {f.sport === 'muscu' ? fmtKg(liveVolume) : livePace}
              </Text>
            </View>
          ) : null}

          <Divider />

          <View style={{ marginBottom: 18 }}>
            <Label>Ressenti</Label>
            <Dots value={f.feel} onChange={set('feel')} />
          </View>

          <Field
            label="Notes"
            value={f.notes}
            onChangeText={set('notes')}
            placeholder="Jambes lourdes, mais bonne fin de séance"
            multiline
          />

          {editing ? (
            <Pressable onPress={confirmDelete} style={styles.delete} android_ripple={{ color: C.line }}>
              <Text style={styles.deleteText}>Supprimer la séance</Text>
            </Pressable>
          ) : null}

          <View style={{ height: 50 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

function MiniField({ label, value, onChangeText, unit, accent }) {
  return (
    <View style={styles.mini}>
      <Text style={styles.miniLabel}>{label}</Text>
      <View style={styles.miniInputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType="numeric"
          placeholder="—"
          placeholderTextColor={C.faint}
          selectionColor={accent}
          style={styles.miniInput}
        />
        {unit ? <Text style={styles.miniUnit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  barTitle: { fontFamily: COND, fontSize: 13, letterSpacing: 1.6, textTransform: 'uppercase', color: C.text },
  close: { fontFamily: COND, fontSize: 14, color: C.dim },
  save: { fontFamily: COND, fontSize: 14, letterSpacing: 0.5 },
  content: { padding: 20 },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginTop: 8,
  },
  dateText: { fontFamily: SANS, fontSize: 16, color: C.text, textTransform: 'capitalize' },
  dateHint: { fontFamily: COND, fontSize: 12, color: C.faint },
  exercise: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  exerciseTop: { flexDirection: 'row', alignItems: 'center' },
  exerciseName: { flex: 1, fontFamily: SANS, fontSize: 16, color: C.text, padding: 0 },
  remove: { fontSize: 15, color: C.faint, paddingHorizontal: 6 },
  exerciseRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  mini: { flex: 1 },
  miniLabel: { fontFamily: COND, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: C.faint },
  miniInputRow: { flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: C.line },
  miniInput: { flex: 1, fontFamily: MONO, fontSize: 18, color: C.text, paddingVertical: 4, paddingHorizontal: 0 },
  miniUnit: { fontFamily: COND, fontSize: 11, color: C.faint, paddingBottom: 8 },
  addExercise: { paddingVertical: 14 },
  addExerciseText: { fontFamily: COND, fontSize: 14, letterSpacing: 0.4 },
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 8,
  },
  liveLabel: { fontFamily: COND, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: C.dim },
  liveValue: { fontFamily: MONO, fontSize: 18 },
  delete: { alignItems: 'center', paddingVertical: 16, marginTop: 10 },
  deleteText: { fontFamily: COND, fontSize: 14, color: C.danger, letterSpacing: 0.4 },
});
