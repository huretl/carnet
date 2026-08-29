import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, MONO, COND, SPORTS } from '../theme';
import { pad } from '../utils';

// Une horloge de bassin : sept secteurs, un par jour. Chaque séance
// dessine son arc, à la couleur de sa discipline.
const SIZE = 250;
const CX = 125;
const CY = 125;
const R = 94;
const SW = 11;
const SLOT = 360 / 7;
const GAP = 8; // respiration entre deux jours
const SUBGAP = 2.5; // respiration entre deux séances du même jour

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const polar = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};

const arc = (r, a0, a1) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

export default function WeekDial({ byDay, minutes, count, todayIndex }) {
  const big = minutes >= 60 ? `${Math.floor(minutes / 60)}h${pad(minutes % 60)}` : `${minutes}`;

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        {LETTERS.map((_, i) => (
          <Path
            key={`track-${i}`}
            d={arc(R, i * SLOT + GAP / 2, (i + 1) * SLOT - GAP / 2)}
            stroke={C.surface2}
            strokeWidth={SW}
            strokeLinecap="round"
            fill="none"
          />
        ))}
        {byDay.map((list, i) => {
          if (!list.length) return null;
          const a0 = i * SLOT + GAP / 2;
          const a1 = (i + 1) * SLOT - GAP / 2;
          const span = (a1 - a0 - SUBGAP * (list.length - 1)) / list.length;
          return list.map((s, j) => {
            const b0 = a0 + j * (span + SUBGAP);
            return (
              <Path
                key={s.id}
                d={arc(R, b0, b0 + span)}
                stroke={SPORTS[s.sport].color}
                strokeWidth={SW}
                strokeLinecap="round"
                fill="none"
              />
            );
          });
        })}
      </Svg>

      {LETTERS.map((letter, i) => {
        const [x, y] = polar(R + 25, i * SLOT + SLOT / 2);
        return (
          <Text
            key={`d-${i}`}
            style={[
              styles.letter,
              { left: x - 13, top: y - 9, color: i === todayIndex ? C.text : C.faint },
            ]}
          >
            {letter}
          </Text>
        );
      })}

      <View style={styles.center} pointerEvents="none">
        <Text style={styles.big}>{big}</Text>
        <Text style={styles.unit}>{minutes >= 60 ? 'cette semaine' : 'minutes'}</Text>
        <Text style={styles.count}>
          {count === 0 ? 'aucune séance' : count === 1 ? '1 séance' : `${count} séances`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignSelf: 'center' },
  letter: {
    position: 'absolute',
    width: 26,
    textAlign: 'center',
    fontFamily: COND,
    fontSize: 13,
    letterSpacing: 1,
  },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: MONO, fontSize: 46, color: C.text, letterSpacing: -1 },
  unit: { fontFamily: COND, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: C.dim, marginTop: 2 },
  count: { fontFamily: COND, fontSize: 12, color: C.faint, marginTop: 10 },
});
