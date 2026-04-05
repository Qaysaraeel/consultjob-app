import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { saveCV } from '../storage/cv';

export default function CVBuilderScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState('');
  const [education, setEducation] = useState('');
  const [projects, setProjects] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s) return;
    if (!skills.includes(s)) setSkills(prev => [...prev, s]);
    setSkillInput('');
  };

  const removeSkill = (s: string) => setSkills(prev => prev.filter(x => x !== s));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!fullName.trim()) e.fullName = 'Nama wajib diisi';
    if (skills.length === 0) e.skills = 'Minimal 1 skill';
    if (!experience.trim()) e.experience = 'Pengalaman wajib diisi';
    if (!education.trim()) e.education = 'Pendidikan wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    await saveCV({ fullName: fullName.trim(), skills, experience: experience.trim(), education: education.trim(), projects: projects.trim() });
    router.replace('/jobseeker/jobs');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Buat CV Kamu</Text>
      <Text style={styles.subtitle}>Lengkapi data untuk mulai melamar pekerjaan</Text>

      <AppInput label="Nama Lengkap" value={fullName} onChangeText={setFullName}
        placeholder="John Doe" error={errors.fullName} />

      <View style={styles.skillSection}>
        <Text style={styles.label}>Skills</Text>
        <View style={styles.skillRow}>
          <AppInput label="" value={skillInput} onChangeText={setSkillInput}
            placeholder="Contoh: React Native" style={styles.skillInput}
            onSubmitEditing={addSkill} returnKeyType="done" />
          <TouchableOpacity style={styles.addBtn} onPress={addSkill}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        {errors.skills ? <Text style={styles.error}>{errors.skills}</Text> : null}
        <View style={styles.tagRow}>
          {skills.map(s => (
            <TouchableOpacity key={s} style={styles.tag} onPress={() => removeSkill(s)}>
              <Text style={styles.tagText}>{s} ✕</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <AppInput label="Pengalaman Kerja" value={experience} onChangeText={setExperience}
        placeholder="Contoh: 2 tahun sebagai Frontend Dev di PT ABC"
        multiline numberOfLines={3} textAlignVertical="top" error={errors.experience} />

      <AppInput label="Pendidikan" value={education} onChangeText={setEducation}
        placeholder="Contoh: S1 Teknik Informatika - Universitas XYZ"
        error={errors.education} />

      <AppInput label="Projects (opsional)" value={projects} onChangeText={setProjects}
        placeholder="Contoh: E-commerce app, Portfolio website"
        multiline numberOfLines={3} textAlignVertical="top" />

      <AppButton title="Simpan CV & Lanjutkan" onPress={handleSave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '800', color: '#0a7ea4', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#666', marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 5 },
  skillSection: { marginBottom: 14 },
  skillRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  skillInput: { flex: 1 },
  addBtn: {
    backgroundColor: '#0a7ea4', width: 42, height: 42,
    borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  addBtnText: { color: '#fff', fontSize: 22, lineHeight: 24 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  tag: { backgroundColor: '#e8f4f8', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { color: '#0a7ea4', fontSize: 13, fontWeight: '500' },
  error: { color: '#e53e3e', fontSize: 12, marginTop: 2 },
});
