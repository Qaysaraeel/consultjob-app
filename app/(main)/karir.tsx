import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, TextInput,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getJobs, Job } from '../../storage/jobs';

export default function KarirScreen() {
  const router = useRouter();
  const [jobs, setJobs]       = useState<Job[]>([]);
  const [query, setQuery]     = useState('');

  useFocusEffect(useCallback(() => { getJobs().then(setJobs); }, []));

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(query.toLowerCase()) ||
    j.companyName.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Karir</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#C7C7CC" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari posisi atau perusahaan..."
            placeholderTextColor="#C7C7CC"
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>Belum ada lowongan tersedia</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => router.push({
              pathname: '/jobseeker/result',
              params: { jobId: item.id },
            } as any)}
          >
            <View style={styles.cardTop}>
              <View style={styles.companyLogo}>
                <Text style={styles.companyLogoText}>
                  {item.companyName.charAt(0)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.jobTitle}>{item.title}</Text>
                <Text style={styles.companyName}>{item.companyName}</Text>
              </View>
            </View>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
            <View style={styles.skillRow}>
              {item.requiredSkills.slice(0, 4).map(s => (
                <View key={s} style={styles.skillTag}>
                  <Text style={styles.skillText}>{s}</Text>
                </View>
              ))}
              {item.requiredSkills.length > 4 && (
                <View style={styles.skillTag}>
                  <Text style={styles.skillText}>+{item.requiredSkills.length - 4}</Text>
                </View>
              )}
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.applyBtn}>Lihat Kecocokan →</Text>
            </View>
          </TouchableOpacity>
        )}
      />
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
  title: { fontSize: 22, fontWeight: '700', color: '#1C1C1E', marginBottom: 12 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F2F2F7', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 9, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1C1C1E' },
  list: { padding: 16, gap: 12 },
  empty: { textAlign: 'center', color: '#C7C7CC', marginTop: 60, fontSize: 14 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  companyLogo: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#E8F4F8', justifyContent: 'center', alignItems: 'center',
  },
  companyLogoText: { fontSize: 16, fontWeight: '700', color: '#0a7ea4' },
  jobTitle: { fontSize: 15, fontWeight: '600', color: '#1C1C1E' },
  companyName: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  desc: { fontSize: 13, color: '#3C3C43', lineHeight: 18, marginBottom: 10 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  skillTag: {
    backgroundColor: '#F2F2F7', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  skillText: { fontSize: 11, color: '#3C3C43', fontWeight: '500' },
  cardFooter: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E5EA', paddingTop: 10 },
  applyBtn: { fontSize: 13, color: '#0a7ea4', fontWeight: '600' },
});
