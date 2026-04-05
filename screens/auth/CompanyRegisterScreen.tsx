import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { register, RegisterPayload } from '../../storage/auth';
import InputField from '../../components/cv/InputField';
import SelectField from '../../components/cv/SelectField';
import AppButton from '../../components/AppButton';

const INDUSTRIES = [
  'Teknologi',
  'Keuangan',
  'Kesehatan',
  'Pendidikan',
  'Retail',
  'Manufaktur',
  'Jasa',
  'Lainnya',
];

export default function CompanyRegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    website: '',
    description: '',
    industry: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});

  const set = (key: keyof typeof form, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const validate = () => {
    const e: typeof errors = {};
    if (!form.companyName.trim()) e.companyName = 'Nama perusahaan wajib diisi';
    if (!form.email.trim()) e.email = 'Email wajib diisi';
    if (!form.password) e.password = 'Password wajib diisi';
    if (form.password.length < 6) e.password = 'Password minimal 6 karakter';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Password tidak cocok';
    if (!form.phone.trim()) e.phone = 'Nomor telepon wajib diisi';
    if (!form.address.trim()) e.address = 'Alamat wajib diisi';
    if (!form.city.trim()) e.city = 'Kota wajib diisi';
    if (!form.postalCode.trim()) e.postalCode = 'Kode pos wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const payload: RegisterPayload = {
        role: 'company',
        email: form.email.trim(),
        password: form.password,
        firstName: form.companyName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        ...(form.website.trim() && { website: form.website.trim() }),
        ...(form.description.trim() && { description: form.description.trim() }),
        ...(form.industry && { industry: form.industry }),
      };

      const result = await register(payload);
      if (result.error) {
        Alert.alert('Registrasi Gagal', result.error);
      } else {
        Alert.alert(
          'Berhasil!',
          'Akun perusahaan berhasil dibuat. Selamat datang di ConsultJob!',
          [{ text: 'OK', onPress: () => router.replace('/company/dashboard') }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#1C1C1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daftar sebagai Perusahaan</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Info Section */}
      <View style={styles.infoCard}>
        <Ionicons name="business" size={24} color="#0a7ea4" />
        <Text style={styles.infoTitle}>Bergabung sebagai Perusahaan</Text>
        <Text style={styles.infoText}>
          Buat akun perusahaan untuk memposting lowongan kerja dan menemukan kandidat terbaik.
        </Text>
      </View>

      {/* Form */}
      <View style={styles.form}>

        {/* Company Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Perusahaan</Text>

          <InputField
            label="Nama Perusahaan"
            required
            value={form.companyName}
            onChangeText={v => set('companyName', v)}
            placeholder="PT Teknologi Maju"
            error={errors.companyName}
          />

          <InputField
            label="Email Perusahaan"
            required
            value={form.email}
            onChangeText={v => set('email', v)}
            placeholder="hr@company.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />

          <InputField
            label="Password"
            required
            value={form.password}
            onChangeText={v => set('password', v)}
            placeholder="Minimal 6 karakter"
            secureTextEntry
            error={errors.password}
          />

          <InputField
            label="Konfirmasi Password"
            required
            value={form.confirmPassword}
            onChangeText={v => set('confirmPassword', v)}
            placeholder="Ulangi password"
            secureTextEntry
            error={errors.confirmPassword}
          />

          <InputField
            label="Nomor Telepon"
            required
            value={form.phone}
            onChangeText={v => set('phone', v)}
            placeholder="+62 812 3456 7890"
            keyboardType="phone-pad"
            error={errors.phone}
          />
        </View>

        {/* Company Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detail Perusahaan</Text>

          <InputField
            label="Alamat"
            required
            value={form.address}
            onChangeText={v => set('address', v)}
            placeholder="Jl. Sudirman No. 1"
            error={errors.address}
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <InputField
                label="Kota"
                required
                value={form.city}
                onChangeText={v => set('city', v)}
                placeholder="Jakarta"
                error={errors.city}
              />
            </View>
            <View style={styles.half}>
              <InputField
                label="Kode Pos"
                required
                value={form.postalCode}
                onChangeText={v => set('postalCode', v)}
                placeholder="12345"
                keyboardType="numeric"
                error={errors.postalCode}
              />
            </View>
          </View>
        </View>

        {/* Optional */}
        <TouchableOpacity
          style={styles.toggleOptional}
          onPress={() => setShowOptional(!showOptional)}
        >
          <Text style={styles.toggleText}>
            {showOptional ? '▲ Sembunyikan' : '▼ Tampilkan'} Informasi Tambahan (Opsional)
          </Text>
        </TouchableOpacity>

        {showOptional && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informasi Tambahan</Text>

            <InputField
              label="Website"
              value={form.website}
              onChangeText={v => set('website', v)}
              placeholder="https://company.com"
              autoCapitalize="none"
            />

            <InputField
              label="Deskripsi Perusahaan"
              value={form.description}
              onChangeText={v => set('description', v)}
              placeholder="Ceritakan tentang perusahaan Anda..."
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <SelectField
              label="Industri"
              value={form.industry}
              options={INDUSTRIES}
              onChange={v => set('industry', v)}
              placeholder="Pilih industri perusahaan"
            />
          </View>
        )}

        <AppButton
          title={loading ? "Mendaftarkan..." : "Daftar sebagai Perusahaan"}
          onPress={handleRegister}
          disabled={loading}
        />

        <TouchableOpacity
          style={styles.switchBtn}
          onPress={() => router.replace('/auth/register')}
        >
          <Text style={styles.switchText}>
            Ingin daftar sebagai Job Seeker? <Text style={styles.switchLink}>Klik di sini</Text>
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F2F2F7' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 52, paddingBottom: 12, paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA',
  },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: '#1C1C1E', textAlign: 'center' },
  infoCard: {
    backgroundColor: '#fff', margin: 16, padding: 20, borderRadius: 12,
    alignItems: 'center', gap: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  infoTitle: { fontSize: 18, fontWeight: '700', color: '#1C1C1E', textAlign: 'center' },
  infoText: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },
  form: { padding: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1C1C1E', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  toggleOptional: { paddingVertical: 12, alignItems: 'center', marginBottom: 12 },
  toggleText: { color: '#0a7ea4', fontSize: 14, fontWeight: '600' },
  switchBtn: { paddingVertical: 16, alignItems: 'center' },
  switchText: { fontSize: 14, color: '#666', textAlign: 'center' },
  switchLink: { color: '#0a7ea4', fontWeight: '600' },
  bottomSpace: { height: 20 },
});