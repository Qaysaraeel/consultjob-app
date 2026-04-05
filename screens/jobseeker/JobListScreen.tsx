import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getJobs, Job } from '../../storage/jobs';
import { getUser } from '../../storage/auth';

export default function JobListScreen() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [userName, setUserName] = useState('');

  useFocusEffect(
    useCallback(() => {
      getJobs().then(setJobs);
      getUser().then(u => u && setUserName(`${u.firstName} ${u.lastName}`.trim()));
    }, [])
  );

  const renderItem = ({ item }: { item: Job }) => (
    <View style={styles.card}>
      <Text style={styles.jobTitle}>{item.title}</Text>
      <Text style={styles.company}>{item.companyName}</Text>
      <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
      <View style={styles.skillRow}>
        {item.requiredSkills.map(s => (
          <View key={s} style={styles.skillTag}>
            <Text style={styles.skillText}>{s}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity
        style={styles.applyBtn}
        onPress={() => router.push({ pathname: '/jobseeker/result', params: { jobId: item.id } })}
      >
        <Text style={styles.applyText}>Lihat Kecocokan & Apply</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>Halo, {userName}</Text>
          <Ionicons name="hand-left" size={20} color="#0a7ea4" />
        </View>
        <Text style={styles.subtitle}>Temukan pekerjaan yang cocok untukmu</Text>
      </View>
      <FlatList
        data={jobs}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Belum ada lowongan tersedia</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: { backgroundColor: '#0a7ea4', padding: 20, paddingTop: 50 },
  greetingContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  greeting: { fontSize: 20, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 13, color: '#cce8f0', marginTop: 2 },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6,
  },
  jobTitle: { fontSize: 16, fontWeight: '700', color: '#111' },
  company: { fontSize: 13, color: '#0a7ea4', marginTop: 2, marginBottom: 6 },
  desc: { fontSize: 13, color: '#555', marginBottom: 10, lineHeight: 18 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  skillTag: { backgroundColor: '#e8f4f8', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  skillText: { fontSize: 11, color: '#0a7ea4', fontWeight: '500' },
  applyBtn: { backgroundColor: '#0a7ea4', padding: 11, borderRadius: 8, alignItems: 'center' },
  applyText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  empty: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 14 },
});
