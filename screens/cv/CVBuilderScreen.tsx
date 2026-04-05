import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ActivityIndicator, TouchableOpacity, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import StepIndicator from '../../components/cv/StepIndicator';
import Step1PersonalInfo from './Step1PersonalInfo';
import Step2Experience from './Step2Experience';
import Step3Review from './Step3Review';
import { FullCV, defaultPersonal, defaultExperience, PersonalInfo } from '../../types/cv';
import { getUser } from '../../storage/auth';
import { getCVById, saveFullCV, deleteCV } from '../../storage/cv';

const STEP_TITLES = ['Info Pribadi', 'Pengalaman', 'Review CV'];

export default function CVBuilderScreen() {
  const router = useRouter();
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();

  const [step, setStep]   = useState(0);
  const [ready, setReady] = useState(false);
  const [cv, setCV]       = useState<FullCV>({
    id: Date.now().toString(),
    createdAt: Date.now(),
    personal: defaultPersonal(),
    experience: defaultExperience(),
  });

  useEffect(() => {
    (async () => {
      if (cvId) {
        const existing = await getCVById(cvId);
        if (existing) { setCV(existing); setReady(true); return; }
      }
      const user = await getUser();
      if (user) {
        const prefilled: PersonalInfo = {
          ...defaultPersonal(),
          firstName: user.firstName, lastName: user.lastName,
          email: user.email, phone: user.phone,
          address: user.address, city: user.city, postalCode: user.postalCode,
        };
        setCV(prev => ({ ...prev, personal: prefilled }));
      }
      setReady(true);
    })();
  }, [cvId]);

  const updatePersonal   = (personal: FullCV['personal'])     => setCV(p => ({ ...p, personal }));
  const updateExperience = (experience: FullCV['experience']) => setCV(p => ({ ...p, experience }));

  const goToStep = async (next: number) => {
    await saveFullCV(cv);
    setStep(next);
  };

  const handleDelete = () => {
    if (!cvId) {
      Alert.alert('Info', 'CV ini belum disimpan, tidak ada yang bisa dihapus');
      return;
    }
    
    Alert.alert(
      'Hapus CV',
      'Apakah Anda yakin ingin menghapus CV ini? Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive', 
          onPress: () => {
            deleteCV(cvId).then(() => {
              router.back();
            }).catch((err) => {
              console.error('Delete error:', err);
              Alert.alert('Error', 'Gagal menghapus CV');
            });
          }
        },
      ]
    );
  };

  if (!ready) {
    return (
      <View style={s.loading}>
        <ActivityIndicator size="large" color="#0a7ea4" />
      </View>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#1C1C1E" />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>
            {cvId ? 'Sunting CV' : 'Buat CV'}
          </Text>
          <Text style={s.headerSub}>{STEP_TITLES[step]}</Text>
        </View>
        {cvId && (
          <TouchableOpacity style={s.deleteBtn} onPress={handleDelete} activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
          </TouchableOpacity>
        )}
        {!cvId && <View style={{ width: 36 }} />}
      </View>

      {/* Step Indicator */}
      <StepIndicator current={step} />

      {/* Content */}
      <View style={s.content}>
        {step === 0 && (
          <Step1PersonalInfo
            data={cv.personal}
            onChange={updatePersonal}
            onNext={() => goToStep(1)}
          />
        )}
        {step === 1 && (
          <Step2Experience
            data={cv.experience}
            onChange={updateExperience}
            onNext={() => goToStep(2)}
            onBack={() => goToStep(0)}
          />
        )}
        {step === 2 && (
          <Step3Review
            cv={cv}
            onBack={() => setStep(1)}
            onDone={() => router.replace('/(main)')}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  loading:   { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2F2F7' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA',
  },
  backBtn:      { width: 36, height: 36, justifyContent: 'center' },
  deleteBtn:    { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle:  { fontSize: 16, fontWeight: '600', color: '#1C1C1E' },
  headerSub:    { fontSize: 12, color: '#8E8E93', marginTop: 1 },
  content:      { flex: 1 },
});
