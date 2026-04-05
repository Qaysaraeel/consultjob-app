import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { getCVList, deleteCV } from '../../storage/cv';
import { FullCV } from '../../types/cv';

export default function CVTabScreen() {
  const router = useRouter();
  const [cvList, setCvList] = useState<FullCV[]>([]);

  useFocusEffect(useCallback(() => {
    getCVList().then(list =>
      setCvList([...list].sort((a, b) => b.createdAt - a.createdAt))
    );
  }, []));

  const handleDelete = (cv: FullCV) => {
    Alert.alert('Hapus CV', `Hapus CV "${cv.personal.desiredPosition || cv.personal.firstName}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          await deleteCV(cv.id);
          setCvList(prev => prev.filter(c => c.id !== cv.id));
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>CV Saya</Text>
        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => router.push('/jobseeker/cv-builder' as any)}
        >
          <Text style={styles.newBtnText}>+ Buat CV</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cvList}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Belum ada CV</Text>
            <Text style={styles.emptySub}>Buat CV pertamamu untuk mulai melamar pekerjaan</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/jobseeker/cv-builder' as any)}
            >
              <Text style={styles.emptyBtnText}>Buat CV Sekarang</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const name     = `${item.personal.firstName} ${item.personal.lastName}`.trim();
          const position = item.personal.desiredPosition || 'Tanpa Posisi';
          const date     = new Date(item.createdAt).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric',
          });
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => router.push({
                pathname: '/jobseeker/cv-detail',
                params: { cvId: item.id },
              } as any)}
            >
              <View style={styles.cardLeft}>
                <View style={styles.cardInitial}>
                  <Text style={styles.cardInitialText}>
                    {item.personal.firstName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{name}</Text>
                <Text style={styles.cardPos}>{position}</Text>
                <Text style={styles.cardDate}>Dibuat {date}</Text>
                <View style={styles.cardSkills}>
                  {item.experience.skills.slice(0, 3).map(s => (
                    <View key={s.id} style={styles.skillTag}>
                      <Text style={styles.skillText}>{s.name}</Text>
                    </View>
                  ))}
                  {item.experience.skills.length > 3 && (
                    <View style={styles.skillTag}>
                      <Text style={styles.skillText}>+{item.experience.skills.length - 3}</Text>
                    </View>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.deleteDots}>···</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  header: {
    backgroundColor: '#fff', paddingTop: 56,
    paddingHorizontal: 20, paddingBottom: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA',
  },
  title: { fontSize: 22, fontWeight: '700', color: '#1C1C1E' },
  newBtn: {
    backgroundColor: '#0a7ea4', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  newBtnText: { fontSize: 13, fontWeight: '600', color: '#fff' },
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  cardLeft: {},
  cardInitial: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#E8F4F8', justifyContent: 'center', alignItems: 'center',
  },
  cardInitialText: { fontSize: 18, fontWeight: '700', color: '#0a7ea4' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#1C1C1E' },
  cardPos:  { fontSize: 13, color: '#0a7ea4', marginTop: 2 },
  cardDate: { fontSize: 11, color: '#C7C7CC', marginTop: 3, marginBottom: 8 },
  cardSkills: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  skillTag: {
    backgroundColor: '#F2F2F7', borderRadius: 6,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  skillText: { fontSize: 10, color: '#3C3C43', fontWeight: '500' },
  deleteBtn: { padding: 4 },
  deleteDots: { fontSize: 16, color: '#C7C7CC', letterSpacing: 1 },
  emptyWrap: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: '#1C1C1E', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#8E8E93', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  emptyBtn: {
    backgroundColor: '#0a7ea4', borderRadius: 12,
    paddingHorizontal: 24, paddingVertical: 12,
  },
  emptyBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});
