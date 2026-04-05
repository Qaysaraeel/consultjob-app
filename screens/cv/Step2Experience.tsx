import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import {
  ExperienceData, WorkExperience, Education,
  Skill, Achievement, Language, Certificate,
} from '../../types/cv';
import InputField from '../../components/cv/InputField';
import SelectField from '../../components/cv/SelectField';
import DatePickerField from '../../components/cv/DatePickerField';
import SectionCard from '../../components/cv/SectionCard';
import AppButton from '../../components/AppButton';

interface Props {
  data: ExperienceData;
  onChange: (data: ExperienceData) => void;
  onNext: () => void;
  onBack: () => void;
}

const uid = () => Date.now().toString() + Math.random().toString(36).slice(2);
const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Expert'];
const LANG_LEVELS = ['Dasar', 'Percakapan', 'Profesional', 'Native'];
const SEKARANG = 'sekarang';

// ── EndDateField: DatePicker + toggle "Sekarang" ─────────────────────────────
function EndDateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const isNow = value === SEKARANG;
  return (
    <View style={endStyles.wrapper}>
      <Text style={endStyles.label}>Selesai</Text>
      <TouchableOpacity
        style={[endStyles.toggle, isNow && endStyles.toggleActive]}
        onPress={() => onChange(isNow ? '' : SEKARANG)}
        activeOpacity={0.8}
      >
        <View style={[endStyles.checkbox, isNow && endStyles.checkboxActive]}>
          {isNow && <Text style={endStyles.checkmark}>✓</Text>}
        </View>
        <Text style={[endStyles.toggleText, isNow && endStyles.toggleTextActive]}>
          Sekarang (masih berlangsung)
        </Text>
      </TouchableOpacity>
      {!isNow && (
        <DatePickerField
          label=""
          mode="month-year"
          value={value}
          onChange={onChange}
        />
      )}
    </View>
  );
}

export default function Step2Experience({ data, onChange, onNext, onBack }: Props) {
  const set = (key: keyof ExperienceData, val: unknown) =>
    onChange({ ...data, [key]: val });

  // ── Work Experience ──────────────────────────────────────────────
  const addWork = () =>
    set('workExperiences', [...data.workExperiences, {
      id: uid(), position: '', city: '', company: '',
      startDate: '', endDate: '', description: '',
    } as WorkExperience]);

  const updateWork = (id: string, key: keyof WorkExperience, val: string) =>
    set('workExperiences', data.workExperiences.map(w => w.id === id ? { ...w, [key]: val } : w));

  const removeWork = (id: string) =>
    set('workExperiences', data.workExperiences.filter(w => w.id !== id));

  // ── Education ────────────────────────────────────────────────────
  const addEdu = () =>
    set('educations', [...data.educations, {
      id: uid(), degree: '', city: '', school: '',
      startDate: '', endDate: '', description: '',
    } as Education]);

  const updateEdu = (id: string, key: keyof Education, val: string) =>
    set('educations', data.educations.map(e => e.id === id ? { ...e, [key]: val } : e));

  const removeEdu = (id: string) =>
    set('educations', data.educations.filter(e => e.id !== id));

  // ── Interests ────────────────────────────────────────────────────
  const [interestInput, setInterestInput] = useState('');
  const addInterest = () => {
    const v = interestInput.trim();
    if (!v || data.interests.includes(v)) return;
    set('interests', [...data.interests, v]);
    setInterestInput('');
  };

  // ── Skills ───────────────────────────────────────────────────────
  const addSkill = () =>
    set('skills', [...data.skills, { id: uid(), name: '', level: 'Beginner' } as Skill]);

  const updateSkill = (id: string, key: keyof Skill, val: string) =>
    set('skills', data.skills.map(s => s.id === id ? { ...s, [key]: val } : s));

  const removeSkill = (id: string) =>
    set('skills', data.skills.filter(s => s.id !== id));

  // ── Achievements ─────────────────────────────────────────────────
  const addAchievement = () =>
    set('achievements', [...data.achievements, { id: uid(), name: '', organizer: '', date: '' } as Achievement]);

  const updateAchievement = (id: string, key: keyof Achievement, val: string) =>
    set('achievements', data.achievements.map(a => a.id === id ? { ...a, [key]: val } : a));

  const removeAchievement = (id: string) =>
    set('achievements', data.achievements.filter(a => a.id !== id));

  // ── Languages ────────────────────────────────────────────────────
  const addLanguage = () =>
    set('languages', [...data.languages, { id: uid(), name: '', level: '' } as Language]);

  const updateLanguage = (id: string, key: keyof Language, val: string) =>
    set('languages', data.languages.map(l => l.id === id ? { ...l, [key]: val } : l));

  const removeLanguage = (id: string) =>
    set('languages', data.languages.filter(l => l.id !== id));

  // ── Certificates ─────────────────────────────────────────────────
  const addCert = () =>
    set('certificates', [...data.certificates, {
      id: uid(), name: '', organizer: '', startDate: '', endDate: '', description: '',
    } as Certificate]);

  const updateCert = (id: string, key: keyof Certificate, val: string) =>
    set('certificates', data.certificates.map(c => c.id === id ? { ...c, [key]: val } : c));

  const removeCert = (id: string) =>
    set('certificates', data.certificates.filter(c => c.id !== id));

  const handleNext = () => {
    if (!data.profile.trim()) {
      Alert.alert('Profil Kosong', 'Tambahkan ringkasan profil singkat untuk CV yang lebih kuat.');
    }
    onNext();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

      {/* Profile */}
      <SectionCard title="Profil / Summary">
        <InputField
          label="Deskripsi Diri"
          helper="Jelaskan dirimu secara profesional dalam 2–4 kalimat. Sebutkan keahlian utama, pengalaman, dan tujuan karir."
          value={data.profile}
          onChangeText={v => set('profile', v)}
          placeholder="Saya adalah seorang profesional di bidang..."
          multiline
        />
      </SectionCard>

      {/* Work Experience */}
      <SectionCard title="Pengalaman Kerja">
        {data.workExperiences.map((w, i) => (
          <View key={w.id} style={styles.dynamicItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Pengalaman #{i + 1}</Text>
              <TouchableOpacity onPress={() => removeWork(w.id)}>
                <Text style={styles.removeBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
            <InputField label="Posisi" required value={w.position}
              onChangeText={v => updateWork(w.id, 'position', v)}
              placeholder="Frontend Developer"
              helper="Tulis jabatan/posisi yang kamu pegang" />
            <View style={styles.row}>
              <View style={styles.half}>
                <InputField label="Perusahaan" value={w.company}
                  onChangeText={v => updateWork(w.id, 'company', v)} placeholder="PT Contoh" />
              </View>
              <View style={styles.half}>
                <InputField label="Kota" value={w.city}
                  onChangeText={v => updateWork(w.id, 'city', v)} placeholder="Jakarta" />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.half}>
                <DatePickerField label="Mulai" mode="month-year" value={w.startDate}
                  onChange={v => updateWork(w.id, 'startDate', v)} />
              </View>
              <View style={styles.half}>
                <EndDateField value={w.endDate}
                  onChange={v => updateWork(w.id, 'endDate', v)} />
              </View>
            </View>
            <InputField label="Deskripsi" value={w.description}
              onChangeText={v => updateWork(w.id, 'description', v)}
              placeholder="Jelaskan tanggung jawab dan pencapaian kamu..."
              helper="Gunakan kata kerja aktif: Mengembangkan, Memimpin, Meningkatkan..."
              multiline />
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={addWork}>
          <Text style={styles.addBtnText}>+ Tambah Pengalaman Kerja</Text>
        </TouchableOpacity>
      </SectionCard>

      {/* Education */}
      <SectionCard title="Pendidikan & Kualifikasi">
        {data.educations.map((ed, i) => (
          <View key={ed.id} style={styles.dynamicItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Pendidikan #{i + 1}</Text>
              <TouchableOpacity onPress={() => removeEdu(ed.id)}>
                <Text style={styles.removeBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
            <InputField label="Gelar / Jenjang" value={ed.degree}
              onChangeText={v => updateEdu(ed.id, 'degree', v)}
              placeholder="S1 Teknik Informatika"
              helper="Contoh: S1, D3, SMA, SMK" />
            <View style={styles.row}>
              <View style={styles.half}>
                <InputField label="Sekolah / Universitas" value={ed.school}
                  onChangeText={v => updateEdu(ed.id, 'school', v)} placeholder="Universitas XYZ" />
              </View>
              <View style={styles.half}>
                <InputField label="Kota" value={ed.city}
                  onChangeText={v => updateEdu(ed.id, 'city', v)} placeholder="Bandung" />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.half}>
                <DatePickerField label="Mulai" mode="month-year" value={ed.startDate}
                  onChange={v => updateEdu(ed.id, 'startDate', v)} />
              </View>
              <View style={styles.half}>
                <EndDateField value={ed.endDate}
                  onChange={v => updateEdu(ed.id, 'endDate', v)} />
              </View>
            </View>
            <InputField label="Deskripsi (opsional)" value={ed.description}
              onChangeText={v => updateEdu(ed.id, 'description', v)}
              placeholder="IPK, prestasi, atau kegiatan relevan..." multiline />
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={addEdu}>
          <Text style={styles.addBtnText}>+ Tambah Pendidikan</Text>
        </TouchableOpacity>
      </SectionCard>

      {/* Skills */}
      <SectionCard title="Keahlian">
        {data.skills.map((s, i) => (
          <View key={s.id} style={styles.dynamicItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Skill #{i + 1}</Text>
              <TouchableOpacity onPress={() => removeSkill(s.id)}>
                <Text style={styles.removeBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.row}>
              <View style={styles.skillName}>
                <InputField label="Nama Skill" value={s.name}
                  onChangeText={v => updateSkill(s.id, 'name', v)}
                  placeholder="React Native" />
              </View>
              <View style={styles.skillLevel}>
                <SelectField label="Level" value={s.level}
                  options={SKILL_LEVELS}
                  onChange={v => updateSkill(s.id, 'level', v)} />
              </View>
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={addSkill}>
          <Text style={styles.addBtnText}>+ Tambah Skill</Text>
        </TouchableOpacity>
      </SectionCard>

      {/* Interests */}
      <SectionCard title="Minat / Hobi">
        <View style={styles.tagInputRow}>
          <View style={styles.tagInputWrap}>
            <InputField label="" value={interestInput}
              onChangeText={setInterestInput}
              placeholder="Contoh: Membaca, Coding, Desain..."
              onSubmitEditing={addInterest} returnKeyType="done" />
          </View>
          <TouchableOpacity style={styles.tagAddBtn} onPress={addInterest}>
            <Text style={styles.tagAddText}>+</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.tagRow}>
          {data.interests.map(item => (
            <TouchableOpacity key={item} style={styles.tag}
              onPress={() => set('interests', data.interests.filter(x => x !== item))}>
              <Text style={styles.tagText}>{item}</Text>
              <Text style={styles.tagRemove}>×</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SectionCard>

      {/* Languages */}
      <SectionCard title="Bahasa">
        {data.languages.map((l, i) => (
          <View key={l.id} style={styles.dynamicItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Bahasa #{i + 1}</Text>
              <TouchableOpacity onPress={() => removeLanguage(l.id)}>
                <Text style={styles.removeBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.row}>
              <View style={styles.half}>
                <InputField label="Bahasa" value={l.name}
                  onChangeText={v => updateLanguage(l.id, 'name', v)} placeholder="Inggris" />
              </View>
              <View style={styles.half}>
                <SelectField label="Level" value={l.level}
                  options={LANG_LEVELS} onChange={v => updateLanguage(l.id, 'level', v)} />
              </View>
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={addLanguage}>
          <Text style={styles.addBtnText}>+ Tambah Bahasa</Text>
        </TouchableOpacity>
      </SectionCard>

      {/* Achievements */}
      <SectionCard title="Pencapaian">
        {data.achievements.map((a, i) => (
          <View key={a.id} style={styles.dynamicItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Pencapaian #{i + 1}</Text>
              <TouchableOpacity onPress={() => removeAchievement(a.id)}>
                <Text style={styles.removeBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
            <InputField label="Nama Pencapaian" value={a.name}
              onChangeText={v => updateAchievement(a.id, 'name', v)}
              placeholder="Juara 1 Hackathon Nasional" />
            <View style={styles.row}>
              <View style={styles.half}>
                <InputField label="Penyelenggara" value={a.organizer}
                  onChangeText={v => updateAchievement(a.id, 'organizer', v)} placeholder="Kemendikbud" />
              </View>
              <View style={styles.half}>
                <InputField label="Tanggal" value={a.date}
                  onChangeText={v => updateAchievement(a.id, 'date', v)} placeholder="2023" />
              </View>
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={addAchievement}>
          <Text style={styles.addBtnText}>+ Tambah Pencapaian</Text>
        </TouchableOpacity>
      </SectionCard>

      {/* Certificates */}
      <SectionCard title="Sertifikat / Kursus">
        {data.certificates.map((c, i) => (
          <View key={c.id} style={styles.dynamicItem}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Sertifikat #{i + 1}</Text>
              <TouchableOpacity onPress={() => removeCert(c.id)}>
                <Text style={styles.removeBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
            <InputField label="Nama Kursus / Sertifikat" value={c.name}
              onChangeText={v => updateCert(c.id, 'name', v)}
              placeholder="AWS Cloud Practitioner" />
            <InputField label="Penyelenggara" value={c.organizer}
              onChangeText={v => updateCert(c.id, 'organizer', v)} placeholder="Amazon Web Services" />
            <View style={styles.row}>
              <View style={styles.half}>
                <DatePickerField label="Mulai" mode="month-year" value={c.startDate}
                  onChange={v => updateCert(c.id, 'startDate', v)} />
              </View>
              <View style={styles.half}>
                <DatePickerField label="Selesai" mode="month-year" value={c.endDate}
                  onChange={v => updateCert(c.id, 'endDate', v)} />
              </View>
            </View>
            <InputField label="Deskripsi (opsional)" value={c.description}
              onChangeText={v => updateCert(c.id, 'description', v)}
              placeholder="Topik yang dipelajari..." multiline />
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={addCert}>
          <Text style={styles.addBtnText}>+ Tambah Sertifikat</Text>
        </TouchableOpacity>
      </SectionCard>

      <View style={styles.navRow}>
        <AppButton title="← Kembali" onPress={onBack} variant="outline" />
        <View style={styles.navSpacer} />
        <AppButton title="Review CV →" onPress={handleNext} />
      </View>
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#f5f7fa' },
  dynamicItem: {
    borderWidth: 1, borderColor: '#eee', borderRadius: 8,
    padding: 12, marginBottom: 12, backgroundColor: '#fafafa',
  },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemNum: { fontSize: 12, fontWeight: '700', color: '#555' },
  removeBtn: { fontSize: 12, color: '#e53e3e', fontWeight: '600' },
  addBtn: {
    borderWidth: 1.5, borderColor: '#0a7ea4', borderStyle: 'dashed',
    borderRadius: 8, padding: 11, alignItems: 'center',
  },
  addBtnText: { color: '#0a7ea4', fontWeight: '600', fontSize: 13 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  skillName: { flex: 2 },
  skillLevel: { flex: 1.5 },
  tagInputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  tagInputWrap: { flex: 1 },
  tagAddBtn: {
    backgroundColor: '#0a7ea4', width: 40, height: 40,
    borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  tagAddText: { color: '#fff', fontSize: 20, lineHeight: 22 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { 
    backgroundColor: '#e8f4f8', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  tagText: { color: '#0a7ea4', fontSize: 12, fontWeight: '500' },
  tagRemove: { color: '#0a7ea4', fontSize: 14, fontWeight: '600' },
  navRow: { flexDirection: 'row', marginTop: 4 },
  navSpacer: { width: 12 },
  bottomSpace: { height: 20 },
});

const endStyles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: '#222', marginBottom: 2 },
  toggle: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 9,
    backgroundColor: '#fafafa', marginBottom: 8,
  },
  toggleActive: { borderColor: '#0a7ea4', backgroundColor: '#e8f4f8' },
  checkbox: {
    width: 18, height: 18, borderRadius: 4,
    borderWidth: 1.5, borderColor: '#ccc',
    justifyContent: 'center', alignItems: 'center',
  },
  checkboxActive: { backgroundColor: '#0a7ea4', borderColor: '#0a7ea4' },
  checkmark: { color: '#fff', fontSize: 11, fontWeight: '800' },
  toggleText: { fontSize: 12, color: '#888', flex: 1 },
  toggleTextActive: { color: '#0a7ea4', fontWeight: '600' },
});
