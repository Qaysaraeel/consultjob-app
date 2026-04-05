import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { getJobs, Job } from '../../storage/jobs';
import { getUser } from '../../storage/auth';
import { clearUser } from '../../storage/auth';

export default function CompanyDashboardScreen() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [userName, setUserName] = useState('');

  useFocusEffect(
    useCallback(() => {
      getUser().then(u => u && setUserName(`${u.firstName} ${u.lastName}`.trim()));
      getJobs().then(j => setJobs(j.filter(x => x.companyId !== 'demo-company')));
    }, [])
  );

  const handleLogout = async () => {
    await clearUser();
    router.replace('/auth/login');
  };

  const renderItem = ({ item }: { item: Job }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.companyLogo}>
          <Text style={styles.companyLogoText}>{item.companyName.charAt(0)}</Text>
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
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Halo, {userName}</Text>
          <Text style={styles.subtitle}>Kelola lowongan perusahaan kamu</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.postBtn} onPress={() => router.push('/company/post-job')}>
        <Text style={styles.postBtnText}>+ Buat Lowongan Baru</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Lowongan Kamu</Text>
      <FlatList
        data={jobs}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Belum ada lowongan yang dibuat</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: {
    backgroundColor: '#0a7ea4', padding: 20, paddingTop: 50,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  greeting: { fontSize: 20, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 13, color: '#cce8f0', marginTop: 2 },
  logout: { color: '#fff', fontSize: 13, textDecorationLine: 'underline' },
  postBtn: {
    margin: 16, backgroundColor: '#0a7ea4', padding: 14,
    borderRadius: 10, alignItems: 'center',
  },
  postBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333', paddingHorizontal: 16, marginBottom: 8 },
  list: { paddingHorizontal: 16, gap: 10 },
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
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
});
