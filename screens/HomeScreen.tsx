import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, FlatList,
  TouchableOpacity, Alert, Dimensions, TextInput,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { getUser, AuthUser } from '../storage/auth';
import { getCVList, deleteCV } from '../storage/cv';
import { getJobs, Job } from '../storage/jobs';
import { FullCV } from '../types/cv';

const { width: SW } = Dimensions.get('window');
const CARD_W = 200;
const CARD_H = 172;

// ─────────────────────────────────────────────────────────────────────────────
// CV Folder Card
// ─────────────────────────────────────────────────────────────────────────────
function CVCard({ cv, onPress, onMenu }: {
  cv: FullCV; onPress: () => void; onMenu: () => void;
}) {
  const name     = `${cv.personal.firstName} ${cv.personal.lastName}`.trim();
  const position = cv.personal.desiredPosition || 'Tanpa Posisi';
  const skills   = cv.experience.skills.slice(0, 3).map(s => s.name);
  const date     = new Date(cv.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <TouchableOpacity
      style={{ width: CARD_W, height: CARD_H }}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.cardTab}>
        <Text style={styles.cardTabText} numberOfLines={1}>{position}</Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTopRow}>
          <View style={styles.cardInitial}>
            <Text style={styles.cardInitialText}>
              {cv.personal.firstName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity onPress={onMenu} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.cardDots}>···</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.cardName} numberOfLines={1}>{name}</Text>
        <Text style={styles.cardPos}  numberOfLines={1}>{position}</Text>
        <View style={styles.cardDivider} />
        {skills.length > 0 ? (
          <View style={styles.cardSkills}>
            {skills.map(s => (
              <View key={s} style={styles.cardSkillTag}>
                <Text style={styles.cardSkillText} numberOfLines={1}>{s}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.cardNoSkill}>Belum ada skill</Text>
        )}
        <Text style={styles.cardDate}>{date}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// New CV Card
// ─────────────────────────────────────────────────────────────────────────────
function NewCVCard({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity
      style={{ width: CARD_W, height: CARD_H }}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.cardTab, styles.newCardTab]}>
        <Text style={styles.newCardTabText}>Baru</Text>
      </View>
      <View style={styles.newCardBody}>
        <View style={styles.newCardIcon}>
          <Text style={styles.newCardIconText}>+</Text>
        </View>
        <Text style={styles.newCardTitle}>Buat CV Baru</Text>
        <Text style={styles.newCardSub}>Untuk posisi berbeda</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Job Card
// ─────────────────────────────────────────────────────────────────────────────
function JobCard({ job, onPress }: { job: Job; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.jobCard} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.jobCardTop}>
        <View style={styles.jobLogo}>
          <Text style={styles.jobLogoText}>{job.companyName.charAt(0)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <Text style={styles.jobCompany}>{job.companyName}</Text>
        </View>
      </View>
      <Text style={styles.jobDesc} numberOfLines={2}>{job.description}</Text>
      <View style={styles.jobSkills}>
        {job.requiredSkills.slice(0, 3).map(s => (
          <View key={s} style={styles.jobSkillTag}>
            <Text style={styles.jobSkillText}>{s}</Text>
          </View>
        ))}
        {job.requiredSkills.length > 3 && (
          <View style={styles.jobSkillTag}>
            <Text style={styles.jobSkillText}>+{job.requiredSkills.length - 3}</Text>
          </View>
        )}
      </View>
      <View style={styles.jobFooter}>
        <Text style={styles.jobApply}>Lihat Kecocokan →</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Home Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser]     = useState<AuthUser | null>(null);
  const [cvList, setCvList] = useState<FullCV[]>([]);
  const [jobs, setJobs]     = useState<Job[]>([]);
  const [query, setQuery]   = useState('');

  useFocusEffect(
    useCallback(() => {
      getUser().then(setUser);
      getCVList().then(list =>
        setCvList([...list].sort((a, b) => b.createdAt - a.createdAt))
      );
      getJobs().then(setJobs);
    }, [])
  );

  const handleDeleteCV = async (cv: FullCV) => {
    await deleteCV(cv.id);
    const updatedList = await getCVList();
    setCvList([...updatedList].sort((a, b) => b.createdAt - a.createdAt));
  };

  const handleMenu = (cv: FullCV) => {
    Alert.alert(
      'Opsi CV',
      `Pilih aksi untuk CV "${cv.personal.desiredPosition || cv.personal.firstName}"`,
      [
        { text: 'Edit CV', onPress: () => router.push({ pathname: '/jobseeker/cv-builder', params: { cvId: cv.id } }) },
        { text: 'Hapus CV', style: 'destructive', onPress: () => handleDeleteCV(cv) },
        { text: 'Batal', style: 'cancel' },
      ]
    );
  };

  if (!user) return null;

  const isJobseeker = user.role === 'jobseeker';
  const fullName    = `${user.firstName} ${user.lastName}`.trim();
  const hour        = new Date().getHours();
  const greeting    = hour < 12 ? 'Selamat Pagi' : hour < 17 ? 'Selamat Siang' : 'Selamat Malam';

  const filteredJobs = jobs.filter(j =>
    j.title.toLowerCase().includes(query.toLowerCase()) ||
    j.companyName.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={styles.container}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {/* Kiri: avatar + nama */}
          <TouchableOpacity
            style={styles.headerLeft}
            onPress={() => router.push('/(main)/profil')}
            activeOpacity={0.8}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.firstName.charAt(0).toUpperCase()}{user.lastName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.userName}>{fullName}</Text>
            </View>
          </TouchableOpacity>

          {/* Kanan: notifikasi */}
          <TouchableOpacity style={styles.notifBtn} activeOpacity={0.7}>
            <View style={styles.bellWrap}>
              <View style={styles.bellTop} />
              <View style={styles.bellBody} />
              <View style={styles.bellBottom} />
            </View>
            <View style={styles.notifBadge} />
          </TouchableOpacity>
        </View>

        {/* Search + Filter */}
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Cari lowongan atau perusahaan..."
              placeholderTextColor="#C7C7CC"
              value={query}
              onChangeText={setQuery}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn} activeOpacity={0.8}>
            <View style={styles.filterLines}>
              <View style={[styles.filterLine, { width: 16 }]} />
              <View style={[styles.filterLine, { width: 11 }]} />
              <View style={[styles.filterLine, { width: 6 }]} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── CV Section (jobseeker) ── */}
        {isJobseeker && (
          <View style={styles.cvSection}>
            <FlatList
              data={[{ _isNew: true, id: '__new__' } as any, ...cvList]}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cvScrollList}
              snapToInterval={CARD_W + 10}
              decelerationRate="fast"
              renderItem={({ item }) =>
                item._isNew ? (
                  <NewCVCard onPress={() => router.push('/jobseeker/cv-builder' as any)} />
                ) : (
                  <CVCard
                    cv={item}
                    onPress={() => router.push({
                      pathname: '/jobseeker/cv-detail',
                      params: { cvId: item.id },
                    } as any)}
                    onMenu={() => handleMenu(item)}
                  />
                )
              }
            />
          </View>
        )}

        {/* ── Lowongan ── */}
        <View style={styles.jobSection}>
          <Text style={styles.sectionTitle}>Lowongan Terbaru</Text>
          {filteredJobs.length === 0 ? (
            <Text style={styles.jobEmpty}>Tidak ada lowongan ditemukan</Text>
          ) : (
            filteredJobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                onPress={() => router.push({
                  pathname: '/jobseeker/result',
                  params: { jobId: job.id },
                } as any)}
              />
            ))
          )}
        </View>

        <View style={{ height: 16 }} />
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },

  // Header
  header: {
    backgroundColor: '#fff',
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA',
  },
  headerRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#0a7ea4', justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  greeting: { fontSize: 11, color: '#8E8E93' },
  userName: { fontSize: 15, fontWeight: '600', color: '#1C1C1E', marginTop: 1 },

  // Notif
  notifBtn: { position: 'relative', padding: 6 },
  bellWrap: { width: 22, height: 22, alignItems: 'center', justifyContent: 'flex-end' },
  bellTop: {
    width: 5, height: 5, borderRadius: 2.5,
    backgroundColor: '#1C1C1E', marginBottom: -1, zIndex: 1,
  },
  bellBody: {
    width: 16, height: 11,
    borderTopLeftRadius: 8, borderTopRightRadius: 8,
    borderWidth: 2, borderColor: '#1C1C1E', borderBottomWidth: 0,
  },
  bellBottom: {
    width: 18, height: 2, backgroundColor: '#1C1C1E', borderRadius: 1,
  },
  notifBadge: {
    position: 'absolute', top: 4, right: 4,
    width: 7, height: 7, borderRadius: 3.5,
    backgroundColor: '#FF3B30', borderWidth: 1.5, borderColor: '#fff',
  },

  // Search
  searchRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F2F2F7', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 9, gap: 8,
  },
  searchIcon: { fontSize: 16, color: '#8E8E93' },
  searchInput: { flex: 1, fontSize: 14, color: '#1C1C1E', padding: 0 },
  filterBtn: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center', alignItems: 'center',
  },
  filterLines: { gap: 3, alignItems: 'center' },
  filterLine: { height: 2, backgroundColor: '#fff', borderRadius: 1 },

  // Scroll
  scroll: { paddingTop: 0 },

  // CV Section
  cvSection: { paddingTop: 18, paddingBottom: 6 },
  cvScrollList: { gap: 10, paddingHorizontal: 20 },

  // Card base
  cardTab: {
    backgroundColor: '#0a7ea4',
    borderTopLeftRadius: 8, borderTopRightRadius: 8,
    paddingHorizontal: 12, paddingVertical: 5,
    alignSelf: 'flex-start', maxWidth: CARD_W - 20, minWidth: 80,
  },
  cardTabText: { fontSize: 10, fontWeight: '600', color: '#fff' },
  cardBody: {
    backgroundColor: '#fff',
    borderTopRightRadius: 10, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    padding: 12, flex: 1,
    shadowColor: '#000', shadowOpacity: 0.07,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  cardTopRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  cardInitial: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#E8F4F8', justifyContent: 'center', alignItems: 'center',
  },
  cardInitialText: { fontSize: 12, fontWeight: '700', color: '#0a7ea4' },
  cardDots: { fontSize: 14, color: '#C7C7CC', letterSpacing: 1 },
  cardName: { fontSize: 12, fontWeight: '600', color: '#1C1C1E', marginBottom: 1 },
  cardPos:  { fontSize: 10, color: '#8E8E93', marginBottom: 8 },
  cardDivider: { height: StyleSheet.hairlineWidth, backgroundColor: '#E5E5EA', marginBottom: 8 },
  cardSkills: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 },
  cardSkillTag: {
    backgroundColor: '#F2F2F7', borderRadius: 5,
    paddingHorizontal: 6, paddingVertical: 2, maxWidth: 80,
  },
  cardSkillText: { fontSize: 9, color: '#3C3C43', fontWeight: '500' },
  cardNoSkill: { fontSize: 10, color: '#C7C7CC', marginBottom: 8 },
  cardDate: { fontSize: 9, color: '#C7C7CC' },

  // New CV Card
  newCardTab: { backgroundColor: '#E5E5EA' },
  newCardTabText: { fontSize: 10, fontWeight: '600', color: '#8E8E93' },
  newCardBody: {
    backgroundColor: '#fff',
    borderTopRightRadius: 10, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    flex: 1, alignItems: 'center', justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth, borderColor: '#E5E5EA',
    shadowColor: '#000', shadowOpacity: 0.04,
    shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  newCardIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#F2F2F7', justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  newCardIconText: { fontSize: 20, color: '#0a7ea4', fontWeight: '300', lineHeight: 22 },
  newCardTitle: { fontSize: 12, fontWeight: '600', color: '#1C1C1E', marginBottom: 3 },
  newCardSub: { fontSize: 10, color: '#8E8E93', textAlign: 'center', paddingHorizontal: 8 },

  // CV Empty
  cvEmptyCard: {
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth, borderColor: '#E5E5EA',
  },
  cvEmptyText: { fontSize: 12, color: '#C7C7CC', textAlign: 'center', lineHeight: 18 },

  // Job Section
  jobSection: { paddingHorizontal: 20, paddingTop: 22 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#1C1C1E', marginBottom: 14 },
  jobEmpty: { fontSize: 14, color: '#C7C7CC', textAlign: 'center', marginTop: 20 },

  // Job Card
  jobCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  jobCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  jobLogo: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#E8F4F8', justifyContent: 'center', alignItems: 'center',
  },
  jobLogoText: { fontSize: 16, fontWeight: '700', color: '#0a7ea4' },
  jobTitle:   { fontSize: 15, fontWeight: '600', color: '#1C1C1E' },
  jobCompany: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  jobDesc:    { fontSize: 13, color: '#3C3C43', lineHeight: 18, marginBottom: 10 },
  jobSkills:  { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  jobSkillTag: {
    backgroundColor: '#F2F2F7', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  jobSkillText: { fontSize: 11, color: '#3C3C43', fontWeight: '500' },
  jobFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA', paddingTop: 10,
  },
  jobApply: { fontSize: 13, color: '#0a7ea4', fontWeight: '600' },
});
