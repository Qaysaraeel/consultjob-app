import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import AppInput from '../../components/AppInput';
import AppButton from '../../components/AppButton';
import { saveJob } from '../../storage/jobs';
import { getUser } from '../../storage/auth';

export default function PostJobScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s) return;
    if (!requiredSkills.includes(s)) setRequiredSkills(prev => [...prev, s]);
    setSkillInput('');
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Judul wajib diisi';
    if (!description.trim()) e.description = 'Deskripsi wajib diisi';
    if (requiredSkills.length === 0) e.skills = 'Minimal 1 skill';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePost = async () => {
    if (!validate()) return;
    const user = await getUser();
    await saveJob({
      id: Date.now().toString(),
      companyId: user?.id ?? '',
      companyName: user?.firstName ?? '',
      title: title.trim(),
      description: description.trim(),
      requiredSkills,
      createdAt: Date.now(),
    });
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Buat Lowongan</Text>

      <AppInput label="Judul Pekerjaan" value={title} onChangeText={setTitle}
        placeholder="Contoh: Frontend Developer" error={errors.title} />

      <AppInput label="Deskripsi" value={description} onChangeText={setDescription}
        placeholder="Jelaskan tanggung jawab pekerjaan..."
        multiline numberOfLines={4} textAlignVertical="top" error={errors.description} />

      <View style={styles.skillSection}>
        <Text style={styles.label}>Required Skills</Text>
        <View style={styles.skillRow}>
          <AppInput label="" value={skillInput} onChangeText={setSkillInput}
            placeholder="Contoh: React" style={styles.skillInput}
            onSubmitEditing={addSkill} returnKeyType="done" />
          <TouchableOpacity style={styles.addBtn} onPress={addSkill}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        {errors.skills ? <Text style={styles.error}>{errors.skills}</Text> : null}
        <View style={styles.tagRow}>
          {requiredSkills.map(s => (
            <TouchableOpacity key={s} style={styles.tag}
              onPress={() => setRequiredSkills(prev => prev.filter(x => x !== s))}>
              <Text style={styles.tagText}>{s} ✕</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <AppButton title="Post Lowongan" onPress={handlePost} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '800', color: '#0a7ea4', marginBottom: 20 },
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
