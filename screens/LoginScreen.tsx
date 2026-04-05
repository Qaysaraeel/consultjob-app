import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { saveUser } from '../storage/auth';
import { seedDemoJobs } from '../storage/jobs';

export default function LoginScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'jobseeker' | 'company'>('jobseeker');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = 'Nama wajib diisi';
    if (!email.trim()) e.email = 'Email wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    // const user = { id: Date.now().toString(), name: name.trim(), email: email.trim(), role };
    // await saveUser(user);
    await seedDemoJobs();
    if (role === 'company') {
      router.replace('/company/dashboard');
    } else {
      router.replace('/jobseeker/check-cv');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>ConsultJob</Text>
      <Text style={styles.subtitle}>Masuk untuk melanjutkan</Text>

      <View style={styles.roleRow}>
        {(['jobseeker', 'company'] as const).map(r => (
          <TouchableOpacity
            key={r}
            style={[styles.roleBtn, role === r && styles.roleActive]}
            onPress={() => setRole(r)}
          >
            <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
              {r === 'jobseeker' ? '👤 Job Seeker' : '🏢 Company'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <AppInput label="Nama Lengkap" value={name} onChangeText={setName}
        placeholder="Masukkan nama" error={errors.name} />
      <AppInput label="Email" value={email} onChangeText={setEmail}
        placeholder="email@contoh.com" keyboardType="email-address"
        autoCapitalize="none" error={errors.email} />

      <AppButton title="Masuk" onPress={handleLogin} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 32, fontWeight: '800', color: '#0a7ea4', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#666', textAlign: 'center', marginBottom: 28 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  roleBtn: {
    flex: 1, padding: 12, borderRadius: 10, borderWidth: 1.5,
    borderColor: '#ddd', alignItems: 'center',
  },
  roleActive: { borderColor: '#0a7ea4', backgroundColor: '#e8f4f8' },
  roleText: { fontSize: 14, color: '#666', fontWeight: '500' },
  roleTextActive: { color: '#0a7ea4', fontWeight: '700' },
});
