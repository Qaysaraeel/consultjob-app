import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import InputField from '../../components/cv/InputField';
import AppButton from '../../components/AppButton';
import { register, Role } from '../../storage/auth';
import { seedDemoJobs } from '../../storage/jobs';

type Errors = Partial<Record<string, string>>;

export default function RegisterScreen() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('jobseeker');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const validate = (): boolean => {
    const e: Errors = {};
    if (!firstName.trim()) e.firstName = 'Wajib diisi';
    if (!lastName.trim()) e.lastName = 'Wajib diisi';
    if (!email.trim()) e.email = 'Wajib diisi';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Format email tidak valid';
    if (!phone.trim()) e.phone = 'Wajib diisi';
    if (!address.trim()) e.address = 'Wajib diisi';
    if (!city.trim()) e.city = 'Wajib diisi';
    if (!postalCode.trim()) e.postalCode = 'Wajib diisi';
    if (!password) e.password = 'Wajib diisi';
    else if (password.length < 6) e.password = 'Minimal 6 karakter';
    if (!confirmPassword) e.confirmPassword = 'Wajib diisi';
    else if (password !== confirmPassword) e.confirmPassword = 'Password tidak cocok';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await register({
      role, email, password,
      firstName, lastName, phone, address, city, postalCode,
    });
    setLoading(false);
    if (result.error) {
      Alert.alert('Registrasi Gagal', result.error);
      return;
    }
    await seedDemoJobs();
    router.replace('/(main)');
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Buat Akun Baru</Text>
        <Text style={styles.subtitle}>Isi data diri kamu untuk mendaftar</Text>
      </View>

      {/* Role Selector */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Daftar sebagai</Text>
        <View style={styles.roleRow}>
          {(['jobseeker', 'company'] as Role[]).map(r => (
            <TouchableOpacity
              key={r}
              style={[styles.roleBtn, role === r && styles.roleActive]}
              onPress={() => {
                if (r === 'company') {
                  router.replace('/auth/company-register');
                } else {
                  setRole(r);
                }
              }}
            >
              <Ionicons
                name={r === 'jobseeker' ? 'person' : 'briefcase'}
                size={22}
                color={role === r ? '#0a7ea4' : '#666'}
              />
              <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                {r === 'jobseeker' ? 'Job Seeker' : 'Perusahaan'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Data Pribadi */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Data Pribadi</Text>

        <View style={styles.row}>
          <View style={styles.half}>
            <InputField
              label="Nama Depan" required
              value={firstName} onChangeText={setFirstName}
              placeholder="John" error={errors.firstName}
            />
          </View>
          <View style={styles.half}>
            <InputField
              label="Nama Belakang" required
              value={lastName} onChangeText={setLastName}
              placeholder="Doe" error={errors.lastName}
            />
          </View>
        </View>

        <InputField
          label="Nomor Telepon" required
          value={phone} onChangeText={setPhone}
          placeholder="+62 812 3456 7890"
          keyboardType="phone-pad"
          error={errors.phone}
        />

        <InputField
          label="Alamat" required
          value={address} onChangeText={setAddress}
          placeholder="Jl. Contoh No. 1"
          error={errors.address}
        />

        <View style={styles.row}>
          <View style={styles.half}>
            <InputField
              label="Kota" required
              value={city} onChangeText={setCity}
              placeholder="Jakarta" error={errors.city}
            />
          </View>
          <View style={styles.half}>
            <InputField
              label="Kode Pos" required
              value={postalCode} onChangeText={setPostalCode}
              placeholder="12345" keyboardType="numeric"
              error={errors.postalCode}
            />
          </View>
        </View>
      </View>

      {/* Akun */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Data Akun</Text>

        <InputField
          label="Email" required
          value={email} onChangeText={setEmail}
          placeholder="email@contoh.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <View style={styles.passWrap}>
          <InputField
            label="Password" required
            value={password} onChangeText={setPassword}
            placeholder="Minimal 6 karakter"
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

        <InputField
          label="Konfirmasi Password" required
          value={confirmPassword} onChangeText={setConfirmPassword}
          placeholder="Ulangi password"
          secureTextEntry={!showPass}
          error={errors.confirmPassword}
        />
      </View>

      <AppButton title="Daftar Sekarang" onPress={handleRegister} loading={loading} />

      <View style={styles.loginRow}>
        <Text style={styles.loginText}>Sudah punya akun? </Text>
        <TouchableOpacity onPress={() => router.replace('/auth/login')}>
          <Text style={styles.loginLink}>Masuk</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#f0f6fa', padding: 20 },
  header: { marginBottom: 20, marginTop: 8 },
  backBtn: { marginBottom: 12 },
  backText: { color: '#0a7ea4', fontSize: 14, fontWeight: '600' },
  title: { fontSize: 24, fontWeight: '800', color: '#111' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 4 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    marginBottom: 14, elevation: 1,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6,
  },
  sectionLabel: {
    fontSize: 13, fontWeight: '700', color: '#0a7ea4',
    marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1.5, borderColor: '#ddd',
    alignItems: 'center', gap: 4,
  },
  roleActive: { borderColor: '#0a7ea4', backgroundColor: '#e8f4f8' },
  roleText: { fontSize: 13, color: '#666', fontWeight: '500' },
  roleTextActive: { color: '#0a7ea4', fontWeight: '700' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  passWrap: { position: 'relative' },
  showPassBtn: { position: 'absolute', right: 0, top: 0 },
  showPassText: { fontSize: 12, color: '#0a7ea4', fontWeight: '600' },
  loginRow: {
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', marginTop: 16,
  },
  loginText: { fontSize: 14, color: '#666' },
  loginLink: { fontSize: 14, color: '#0a7ea4', fontWeight: '700' },
});
