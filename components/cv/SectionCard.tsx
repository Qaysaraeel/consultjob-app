import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
}

export default function SectionCard({ title, icon, children }: Props) {
  return (
    <View style={s.card}>
      <View style={s.titleContainer}>
        {icon && <Ionicons name={icon} size={14} color="#8E8E93" />}
        <Text style={s.title}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 14, padding: 16,
    marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.04,
    shadowRadius: 6, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  titleContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginBottom: 14,
  },
  title: {
    fontSize: 12, fontWeight: '700', color: '#8E8E93',
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
});
