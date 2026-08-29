import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { C, MONO, COND, SANS } from '../theme';

export function Label({ children, style }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function Field({ label, value, onChangeText, unit, numeric, ...rest }) {
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <View style={styles.inputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType={numeric ? 'numeric' : 'default'}
          placeholderTextColor={C.faint}
          style={[styles.input, numeric && styles.inputNumeric]}
          selectionColor={C.natation}
          {...rest}
        />
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

export function Segmented({ options, value, onChange, accent = C.text }) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const key = typeof o === 'string' ? o : o.key;
        const text = typeof o === 'string' ? o : o.label;
        const on = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            android_ripple={{ color: C.line }}
            style={[styles.segment, on && { backgroundColor: accent + '22', borderColor: accent }]}
          >
            <Text style={[styles.segmentText, on && { color: accent }]}>{text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Dots({ value, onChange }) {
  return (
    <View style={styles.dots}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => onChange(n)} hitSlop={8}>
          <View style={[styles.dot, n <= value && styles.dotOn]} />
        </Pressable>
      ))}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  label: {
    fontFamily: COND,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: C.dim,
  },
  field: { marginBottom: 18 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    marginTop: 6,
  },
  input: {
    flex: 1,
    fontFamily: SANS,
    fontSize: 17,
    color: C.text,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  inputNumeric: { fontFamily: MONO, fontSize: 22 },
  unit: { fontFamily: COND, fontSize: 13, color: C.dim, paddingBottom: 12, marginLeft: 8 },
  segmented: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  segment: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.surface,
  },
  segmentText: { fontFamily: COND, fontSize: 13, color: C.dim, letterSpacing: 0.4 },
  dots: { flexDirection: 'row', gap: 12, marginTop: 10 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  dotOn: { backgroundColor: C.text, borderColor: C.text },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 22 },
});
