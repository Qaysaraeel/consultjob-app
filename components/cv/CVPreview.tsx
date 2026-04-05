import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FullCV } from '../../types/cv';

interface Props {
  cv: FullCV;
}

const formatDate = (d: string) => {
  if (!d) return '';
  if (d === 'sekarang') return 'Sekarang';
  // YYYY-MM → Bulan YYYY
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const parts = d.split('-');
  if (parts.length === 2) {
    const m = parseInt(parts[1], 10);
    return `${months[m - 1] ?? ''} ${parts[0]}`;
  }
  return d;
};

export default function CVPreview({ cv }: Props) {
  const { personal: p, experience: e } = cv;
  const fullName = `${p.firstName} ${p.lastName}`.trim();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>

      {/* ── HEADER ── */}
      <View style={styles.header}>
        {/* Foto kiri atas */}
        {p.photo ? (
          <Image source={{ uri: p.photo }} style={styles.photo} />
        ) : null}

        {/* Info kanan */}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{fullName}</Text>
          {p.desiredPosition ? (
            <Text style={styles.position}>{p.desiredPosition}</Text>
          ) : null}
          <View style={styles.contactGrid}>
            {p.email    ? <Text style={styles.contact}><Ionicons name="mail" size={10} color="#0a7ea4" /> {p.email}</Text>    : null}
            {p.phone    ? <Text style={styles.contact}><Ionicons name="call" size={10} color="#0a7ea4" /> {p.phone}</Text>    : null}
            {p.city     ? <Text style={styles.contact}><Ionicons name="location" size={10} color="#0a7ea4" /> {p.city}</Text>    : null}
            {p.linkedin ? <Text style={styles.contact}><Ionicons name="logo-linkedin" size={10} color="#0a7ea4" /> {p.linkedin}</Text>: null}
            {p.website  ? <Text style={styles.contact}><Ionicons name="globe" size={10} color="#0a7ea4" /> {p.website}</Text> : null}
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* ── PROFIL ── */}
      {e.profile ? (
        <Section title="PROFIL">
          <Text style={styles.body}>{e.profile}</Text>
        </Section>
      ) : null}

      {/* ── PENGALAMAN KERJA ── */}
      {e.workExperiences.length > 0 && (
        <Section title="PENGALAMAN KERJA">
          {e.workExperiences.map(w => (
            <View key={w.id} style={styles.item}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>{w.position}</Text>
                <Text style={styles.itemDate}>
                  {formatDate(w.startDate)} – {formatDate(w.endDate) || 'Sekarang'}
                </Text>
              </View>
              <Text style={styles.itemSub}>{w.company}{w.city ? `, ${w.city}` : ''}</Text>
              {w.description ? <Text style={styles.body}>{w.description}</Text> : null}
            </View>
          ))}
        </Section>
      )}

      {/* ── PENDIDIKAN ── */}
      {e.educations.length > 0 && (
        <Section title="PENDIDIKAN">
          {e.educations.map(ed => (
            <View key={ed.id} style={styles.item}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>{ed.degree}</Text>
                <Text style={styles.itemDate}>
                  {formatDate(ed.startDate)} – {formatDate(ed.endDate) || 'Sekarang'}
                </Text>
              </View>
              <Text style={styles.itemSub}>{ed.school}{ed.city ? `, ${ed.city}` : ''}</Text>
              {ed.description ? <Text style={styles.body}>{ed.description}</Text> : null}
            </View>
          ))}
        </Section>
      )}

      {/* ── KEAHLIAN ── */}
      {e.skills.length > 0 && (
        <Section title="KEAHLIAN">
          <View style={styles.tagRow}>
            {e.skills.map(s => (
              <View key={s.id} style={styles.tag}>
                <Text style={styles.tagText}>{s.name} • {s.level}</Text>
              </View>
            ))}
          </View>
        </Section>
      )}

      {/* ── BAHASA ── */}
      {e.languages.length > 0 && (
        <Section title="BAHASA">
          <View style={styles.tagRow}>
            {e.languages.map(l => (
              <View key={l.id} style={styles.tag}>
                <Text style={styles.tagText}>{l.name} • {l.level}</Text>
              </View>
            ))}
          </View>
        </Section>
      )}

      {/* ── SERTIFIKAT ── */}
      {e.certificates.length > 0 && (
        <Section title="SERTIFIKAT / KURSUS">
          {e.certificates.map(c => (
            <View key={c.id} style={styles.item}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>{c.name}</Text>
                <Text style={styles.itemDate}>
                  {formatDate(c.startDate)}{c.endDate ? ` – ${formatDate(c.endDate)}` : ''}
                </Text>
              </View>
              <Text style={styles.itemSub}>{c.organizer}</Text>
              {c.description ? <Text style={styles.body}>{c.description}</Text> : null}
            </View>
          ))}
        </Section>
      )}

      {/* ── PENCAPAIAN ── */}
      {e.achievements.length > 0 && (
        <Section title="PENCAPAIAN">
          {e.achievements.map(a => (
            <Text key={a.id} style={styles.body}>
              • {a.name}{a.organizer ? ` — ${a.organizer}` : ''}{a.date ? ` (${a.date})` : ''}
            </Text>
          ))}
        </Section>
      )}

      {/* ── MINAT ── */}
      {e.interests.length > 0 && (
        <Section title="MINAT">
          <Text style={styles.body}>{e.interests.join('  •  ')}</Text>
        </Section>
      )}

    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionLine} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24 },

  // Header
  header: { flexDirection: 'row', gap: 16, marginBottom: 16, alignItems: 'flex-start' },
  photo: {
    width: 80, height: 100, borderRadius: 8,
    borderWidth: 2, borderColor: '#0a7ea4',
  },
  headerInfo: { flex: 1 },
  name: { fontSize: 20, fontWeight: '900', color: '#1C1C1E', letterSpacing: -0.5, marginBottom: 2 },
  position: {
    fontSize: 13, color: '#0a7ea4', fontWeight: '700',
    marginTop: 1, marginBottom: 8, letterSpacing: 0.3,
  },
  contactGrid: { gap: 3 },
  contact: { fontSize: 11, color: '#555', lineHeight: 16, fontWeight: '500' },

  divider: { height: 2, backgroundColor: '#0a7ea4', marginVertical: 14 },

  // Section
  section: { marginBottom: 14 },
  sectionTitle: { fontSize: 12, fontWeight: '900', color: '#1C1C1E', letterSpacing: 1, textTransform: 'uppercase' },
  sectionLine: { height: 2, backgroundColor: '#0a7ea4', marginTop: 4, marginBottom: 8 },

  // Item
  item: { marginBottom: 10 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 },
  itemTitle: { fontSize: 13, fontWeight: '700', color: '#1C1C1E', flex: 1 },
  itemDate: { fontSize: 11, color: '#666', marginLeft: 8, fontWeight: '500' },
  itemSub: { fontSize: 11, color: '#0a7ea4', fontWeight: '600', marginBottom: 3 },
  body: { fontSize: 11, color: '#444', lineHeight: 16 },

  // Tags
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: '#E8F4F8', borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: '#0a7ea4',
  },
  tagText: { fontSize: 11, color: '#0a7ea4', fontWeight: '600' },
});
