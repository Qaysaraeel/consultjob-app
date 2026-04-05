import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
}

export default function AppButton({ title, onPress, variant = 'primary', loading, disabled }: Props) {
  return (
    <TouchableOpacity
      style={[styles.btn, variant === 'outline' && styles.outline, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading
        ? <ActivityIndicator color={variant === 'outline' ? '#0a7ea4' : '#fff'} />
        : <Text style={[styles.text, variant === 'outline' && styles.outlineText]}>{title}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { backgroundColor: '#0a7ea4', padding: 14, borderRadius: 10, alignItems: 'center' },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#0a7ea4' },
  disabled: { opacity: 0.5 },
  text: { color: '#fff', fontWeight: '600', fontSize: 15 },
  outlineText: { color: '#0a7ea4' },
});
