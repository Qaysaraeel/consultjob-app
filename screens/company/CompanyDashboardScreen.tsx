import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getJobs, Job } from '../../storage/jobs';
import { getUser } from '../../storage/auth';
import { clearUser } from '../../storage/auth';
import { getCompanyStats } from '../../storage/company';

export default function CompanyDashboardScreen() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplicants: 0,
    pendingApplications: 0,
  });

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const user = await getUser();
        if (user) {
          setUserName(user.firstName);
          const companyStats = await getCompanyStats(user.id);
          setStats(companyStats);
        }
        const allJobs = await getJobs();
        setJobs(allJobs.filter(x => x.companyId !== 'demo-company'));
      };
      loadData();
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
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Halo, {userName}</Text>
          <Text style={styles.subtitle}>Kelola lowongan perusahaan kamu</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="briefcase" size={24} color="#0a7ea4" />
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{stats.totalJobs}</Text>
            <Text style={styles.statLabel}>Total Lowongan</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={24} color="#28a745" />
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{stats.activeJobs}</Text>
            <Text style={styles.statLabel}>Lowongan Aktif</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="people" size={24} color="#ffc107" />
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{stats.totalApplicants}</Text>
            <Text style={styles.statLabel}>Total Pelamar</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="time" size={24} color="#dc3545" />
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{stats.pendingApplications}</Text>
            <Text style={styles.statLabel}>Menunggu Review</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.postBtn} onPress={() => router.push('/company/post-job')}>
        <Text style={styles.postBtnText}>+ Buat Lowongan Baru</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Lowongan Kamu</Text>
      {jobs.length === 0 ? (
        <Text style={styles.empty}>Belum ada lowongan yang dibuat</Text>
      ) : (
        jobs.map(job => (
          <View key={job.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.companyLogo}>
                <Text style={styles.companyLogoText}>{job.companyName.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.jobTitle}>{job.title}</Text>
                <Text style={styles.companyName}>{job.companyName}</Text>
              </View>
            </View>
            <Text style={styles.desc} numberOfLines={2}>{job.description}</Text>
            <View style={styles.skillRow}>
              {job.requiredSkills.slice(0, 4).map(s => (
                <View key={s} style={styles.skillTag}>
                  <Text style={styles.skillText}>{s}</Text>
                </View>
              ))}
              {job.requiredSkills.length > 4 && (
                <View style={styles.skillTag}>
                  <Text style={styles.skillText}>+{job.requiredSkills.length - 4}</Text>
                </View>
              )}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  contentContainer: { paddingBottom: 20 },
  header: {
    backgroundColor: '#0a7ea4', padding: 20, paddingTop: 50,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  greeting: { fontSize: 20, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 13, color: '#cce8f0', marginTop: 2 },
  logout: { color: '#fff', fontSize: 13, textDecorationLine: 'underline' },
  statsContainer: {
    flexDirection: 'row', padding: 16, gap: 12,
  },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 16,
    alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  statContent: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: '800', color: '#1C1C1E' },
  statLabel: { fontSize: 11, color: '#8E8E93', fontWeight: '500', textAlign: 'center' },
  postBtn: {
    margin: 16, backgroundColor: '#0a7ea4', padding: 14,
    borderRadius: 10, alignItems: 'center',
  },
  postBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333', paddingHorizontal: 16, marginBottom: 8 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginHorizontal: 16, marginBottom: 10,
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
  empty: { textAlign: 'center', color: '#999', marginTop: 40, marginHorizontal: 16 },
});
