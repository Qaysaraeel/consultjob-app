import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import AppButton from '../../components/AppButton';
import InputField from '../../components/cv/InputField';
import { login } from '../../storage/auth';
import { seedDemoJobs } from '../../storage/jobs';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email wajib diisi';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Format email tidak valid';
    if (!password) e.password = 'Password wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.error) {
      Alert.alert('Login Gagal', result.error);
      return;
    }
    await seedDemoJobs();
    // Route based on user role
    if (result.user?.role === 'company') {
      router.replace('/company/dashboard');
    } else {
      router.replace('/(main)');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Logo */}
      <View style={styles.logoWrap}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>CJ</Text>
        </View>
        <Text style={styles.appName}>ConsultJob</Text>
        <Text style={styles.tagline}>Karir terbaik dimulai dari sini</Text>
      </View>

      {/* Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Masuk ke Akun</Text>

        <InputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="email@contoh.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <View style={styles.passWrap}>
          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Masukkan password"
            secureTextEntry={!showPass}
            error={errors.password}
          />
          <TouchableOpacity
            style={styles.showPassBtn}
            onPress={() => setShowPass(v => !v)}
          >
            <Text style={styles.showPassText}>{showPass ? 'Sembunyikan' : 'Tampilkan'}</Text>
          </TouchableOpacity>
        </View>

        <AppButton title="Masuk" onPress={handleLogin} loading={loading} />

        {/* Sample Account Button */}
        <TouchableOpacity
          style={styles.sampleBtn}
          onPress={async () => {
            const { createSampleCompanyAccount } = await import('../../storage/auth');
            const { createSampleJobs, createSampleApplications } = await import('../../storage/company');
            await createSampleCompanyAccount();
            await createSampleJobs();
            await createSampleApplications();
            Alert.alert(
              'Berhasil!',
              'Akun sample perusahaan lengkap telah dibuat:\n\n📧 Email: company@consultjob.com\n🔒 Password: company123\n🏢 Company: PT Teknologi Maju\n💼 3 Lowongan Kerja\n👥 5 Pelamar Sample'
            );
          }}
        >
          <Text style={styles.sampleBtnText}>Buat Akun Sample Perusahaan</Text>
        </TouchableOpacity>
      </View>

      {/* Register link */}
      <View style={styles.registerRow}>
        <Text style={styles.registerText}>Belum punya akun? </Text>
        <TouchableOpacity onPress={() => router.push('/auth/register')}>
          <Text style={styles.registerLink}>Daftar Sekarang</Text>
        </TouchableOpacity>
      </View>

      {/* Company register link */}
      <View style={styles.registerRow}>
        <Text style={styles.registerText}>Perusahaan? </Text>
        <TouchableOpacity onPress={() => router.push('/auth/company-register')}>
          <Text style={styles.registerLink}>Daftar sebagai Perusahaan</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, backgroundColor: '#f0f6fa',
    justifyContent: 'center', padding: 24,
  },
  logoWrap: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#0a7ea4', justifyContent: 'center', alignItems: 'center',
    marginBottom: 10, elevation: 4,
    shadowColor: '#0a7ea4', shadowOpacity: 0.3, shadowRadius: 8,
  },
  logoText: { fontSize: 26, fontWeight: '900', color: '#fff' },
  appName: { fontSize: 28, fontWeight: '800', color: '#0a7ea4' },
  tagline: { fontSize: 13, color: '#888', marginTop: 4 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 18 },
  passWrap: { position: 'relative' },
  showPassBtn: { position: 'absolute', right: 0, top: 0 },
  showPassText: { fontSize: 12, color: '#0a7ea4', fontWeight: '600' },
  registerRow: {
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', marginTop: 20,
  },
  registerText: { fontSize: 14, color: '#666' },
  registerLink: { fontSize: 14, color: '#0a7ea4', fontWeight: '700' },  sampleBtn: {
    marginTop: 16, padding: 12, backgroundColor: '#28a745',
    borderRadius: 8, alignItems: 'center',
  },
  sampleBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },});
