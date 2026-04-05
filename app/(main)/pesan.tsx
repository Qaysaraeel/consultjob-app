import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PesanScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pesan</Text>
      </View>
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Belum ada pesan</Text>
        <Text style={styles.emptySub}>Pesan dari perusahaan akan muncul di sini</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  header: {
    backgroundColor: '#fff', paddingTop: 56,
    paddingHorizontal: 20, paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA',
  },
  title: { fontSize: 22, fontWeight: '700', color: '#1C1C1E' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: '#1C1C1E', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#8E8E93', textAlign: 'center', lineHeight: 20 },
});
