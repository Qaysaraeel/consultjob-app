import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const STEPS = ['Info Pribadi', 'Pengalaman', 'Review'];

export default function StepIndicator({ current }: { current: number }) {
  return (
    <View style={s.container}>
      {STEPS.map((label, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <React.Fragment key={i}>
            <View style={s.step}>
              <View style={[s.circle, done && s.circleDone, active && s.circleActive]}>
                {done
                  ? <Ionicons name="checkmark" size={13} color="#fff" />
                  : <Text style={[s.num, active && s.numActive]}>{i + 1}</Text>
                }
              </View>
              <Text style={[s.label, active && s.labelActive, done && s.labelDone]}>
                {label}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View style={[s.line, done && s.lineDone]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 24, paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  step:   { alignItems: 'center', gap: 5 },
  circle: {
    width: 26, height: 26, borderRadius: 13,
    borderWidth: 1.5, borderColor: '#C7C7CC',
    justifyContent: 'center', alignItems: 'center',
  },
  circleDone:   { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  circleActive: { borderColor: '#0a7ea4', borderWidth: 2 },
  num:          { fontSize: 11, fontWeight: '600', color: '#C7C7CC' },
  numActive:    { color: '#0a7ea4' },
  label:        { fontSize: 10, color: '#C7C7CC', fontWeight: '500' },
  labelActive:  { color: '#0a7ea4', fontWeight: '600' },
  labelDone:    { color: '#8E8E93' },
  line:         { flex: 1, height: 1.5, backgroundColor: '#E5E5EA', marginBottom: 20, marginHorizontal: 4 },
  lineDone:     { backgroundColor: '#0a7ea4' },
});
