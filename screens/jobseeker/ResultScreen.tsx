import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getJobs, Job } from '../../storage/jobs';
import { getFullCV } from '../../storage/cv';
import { matchCVToJob, MatchResult } from '../../services/matching';
import AppButton from '../../components/AppButton';

export default function ResultScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);

  useEffect(() => {
    (async () => {
      const [jobs, cv] = await Promise.all([getJobs(), getFullCV()]);
      const found = jobs.find(j => j.id === jobId);
      if (found && cv) {
        setJob(found);
        setResult(matchCVToJob(cv, found));
      }
    })();
  }, [jobId]);

  if (!result || !job) return null;

  const scoreColor = result.score >= 70 ? '#22c55e' : result.score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{job.title}</Text>
      <Text style={styles.company}>{job.companyName}</Text>

      <View style={[styles.scoreBox, { borderColor: scoreColor }]}>
        <Text style={[styles.scoreNum, { color: scoreColor }]}>{result.score}%</Text>
        <Text style={styles.scoreLabel}>Match Score</Text>
      </View>

      <Section title="Skill yang Kamu Miliki" icon="checkmark-circle">
        {result.matchedSkills.length > 0
          ? result.matchedSkills.map(s => <Tag key={s} text={s} color="#22c55e" />)
          : <Text style={styles.none}>Tidak ada skill yang cocok</Text>
        }
      </Section>

      <Section title="Skill yang Belum Dimiliki" icon="close-circle">
        {result.missingSkills.length > 0
          ? result.missingSkills.map(s => <Tag key={s} text={s} color="#ef4444" />)
          : <Text style={styles.none}>Semua skill terpenuhi!</Text>
        }
      </Section>

      {result.recommendations.length > 0 && (
        <Section title="Rekomendasi" icon="bulb">
          {result.recommendations.map((r, i) => (
            <Text key={i} style={styles.rec}>• {r}</Text>
          ))}
        </Section>
      )}

      <AppButton title="Kembali ke Daftar Lowongan" onPress={() => router.back()} variant="outline" />
    </ScrollView>
  );
}

function Section({ title, icon, children }: { title: string; icon?: keyof typeof Ionicons.glyphMap; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitleContainer}>
        {icon && <Ionicons name={icon} size={16} color="#333" />}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.tagRow}>{children}</View>
    </View>
  );
}

function Tag({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: color + '20', borderColor: color }]}>
      <Text style={[styles.tagText, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '800', color: '#111', marginBottom: 2 },
  company: { fontSize: 14, color: '#0a7ea4', marginBottom: 20 },
  scoreBox: {
    alignSelf: 'center', borderWidth: 3, borderRadius: 80,
    width: 140, height: 140, justifyContent: 'center', alignItems: 'center', marginBottom: 28,
  },
  scoreNum: { fontSize: 42, fontWeight: '800' },
  scoreLabel: { fontSize: 13, color: '#666', marginTop: 2 },
  section: { marginBottom: 20 },
  sectionTitleContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#333' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 13, fontWeight: '500' },
  none: { fontSize: 13, color: '#999' },
  rec: { fontSize: 13, color: '#555', lineHeight: 22 },
});
