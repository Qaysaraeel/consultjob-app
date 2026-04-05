import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Image, Alert,
} from 'react-native';
import {
  requestMediaLibraryPermissionsAsync,
  requestCameraPermissionsAsync,
  launchImageLibraryAsync,
  launchCameraAsync,
} from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { PersonalInfo } from '../../types/cv';
import InputField from '../../components/cv/InputField';
import SelectField from '../../components/cv/SelectField';
import DatePickerField from '../../components/cv/DatePickerField';
import SectionCard from '../../components/cv/SectionCard';
import AppButton from '../../components/AppButton';

interface Props {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
  onNext: () => void;
}

const GENDER_OPTIONS = ['Laki-laki', 'Perempuan'];
const MARITAL_OPTIONS = ['Belum Menikah', 'Menikah', 'Cerai'];

export default function Step1PersonalInfo({ data, onChange, onNext }: Props) {
  const [errors, setErrors] = useState<Partial<Record<keyof PersonalInfo, string>>>({});
  const [showOptional, setShowOptional] = useState(false);

  const set = (key: keyof PersonalInfo, val: string) =>
    onChange({ ...data, [key]: val });

  // ── Photo picker ──────────────────────────────────────────────────────────
  const handlePickPhoto = async () => {
    const permission = await requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin Diperlukan', 'Izinkan akses galeri untuk memilih foto profil.');
      return;
    }
    const result = await launchImageLibraryAsync({
      mediaTypes: 'images' as any,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      set('photo', result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const permission = await requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin Diperlukan', 'Izinkan akses kamera untuk mengambil foto.');
      return;
    }
    const result = await launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      set('photo', result.assets[0].uri);
    }
  };

  const handlePhotoPress = () => {
    Alert.alert('Foto Profil', 'Pilih sumber foto', [
      { text: 'Kamera', onPress: handleTakePhoto },
      { text: 'Galeri', onPress: handlePickPhoto },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e: typeof errors = {};
    if (!data.firstName.trim()) e.firstName = 'Wajib diisi';
    if (!data.lastName.trim()) e.lastName = 'Wajib diisi';
    if (!data.email.trim()) e.email = 'Wajib diisi';
    if (!data.phone.trim()) e.phone = 'Wajib diisi';
    if (!data.address.trim()) e.address = 'Wajib diisi';
    if (!data.city.trim()) e.city = 'Wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (validate()) onNext();
    else Alert.alert('Lengkapi Data', 'Harap isi semua field yang wajib diisi.');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

      {/* Language */}
      <SectionCard title="Bahasa CV" icon="globe">
        <View style={styles.langRow}>
          <TouchableOpacity style={[styles.langBtn, styles.langActive]}>
            <Ionicons name="flag" size={16} color="#0a7ea4" />
            <Text style={styles.langActiveText}>Bahasa Indonesia</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.langNote}>Bahasa lain akan tersedia segera</Text>
      </SectionCard>

      {/* Photo */}
      <SectionCard title="Foto Profil" icon="camera">
        <View style={styles.photoRow}>
          {/* Preview */}
          <TouchableOpacity style={styles.photoBox} onPress={handlePhotoPress} activeOpacity={0.8}>
            {data.photo ? (
              <Image source={{ uri: data.photo }} style={styles.photo} />
            ) : (
              <View style={styles.photoEmpty}>
                <Ionicons name="person" size={24} color="#C7C7CC" />
                <Text style={styles.photoEmptyText}>Tap untuk{'\n'}upload</Text>
              </View>
            )}
            {/* overlay edit badge */}
            <View style={styles.photoBadge}>
              <Ionicons name="create" size={12} color="#fff" />
            </View>
          </TouchableOpacity>

          {/* Info & buttons */}
          <View style={styles.photoInfo}>
            <Text style={styles.photoTipTitle}>Tips foto formal:</Text>
            <Text style={styles.photoTip}>• Latar belakang polos</Text>
            <Text style={styles.photoTip}>• Pakaian rapi & formal</Text>
            <Text style={styles.photoTip}>• Rasio 3×4 atau 4×6</Text>
            <Text style={styles.photoTip}>• Format JPG / PNG</Text>
            <View style={styles.photoBtnRow}>
              <TouchableOpacity style={styles.photoBtn} onPress={handleTakePhoto}>
                <Ionicons name="camera" size={14} color="#fff" />
                <Text style={styles.photoBtnText}>Kamera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.photoBtn, styles.photoBtnOutline]} onPress={handlePickPhoto}>
                <Ionicons name="images" size={14} color="#0a7ea4" />
                <Text style={styles.photoBtnOutlineText}>Galeri</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {data.photo ? (
          <TouchableOpacity style={styles.removePhotoBtn} onPress={() => set('photo', '')}>
            <Ionicons name="close" size={14} color="#ef4444" />
            <Text style={styles.removePhotoText}>Hapus foto</Text>
          </TouchableOpacity>
        ) : null}
      </SectionCard>

      {/* Informasi Utama — pre-filled dari profil akun */}
      <SectionCard title="Informasi Utama" icon="document-text">
        <View style={styles.prefillBanner}>
          <Ionicons name="checkmark-circle" size={16} color="#10b981" />
          <Text style={styles.prefillText}>
            Data diisi otomatis dari profil akun kamu. Kamu bisa mengubahnya jika perlu.
          </Text>
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <InputField label="Nama Depan" required value={data.firstName}
              onChangeText={v => set('firstName', v)} placeholder="John"
              error={errors.firstName} />
          </View>
          <View style={styles.half}>
            <InputField label="Nama Belakang" required value={data.lastName}
              onChangeText={v => set('lastName', v)} placeholder="Doe"
              error={errors.lastName} />
          </View>
        </View>

        <InputField label="Email" required value={data.email}
          onChangeText={v => set('email', v)} placeholder="john@email.com"
          keyboardType="email-address" autoCapitalize="none" error={errors.email} />

        <InputField
          label="Posisi yang Diinginkan"
          value={data.desiredPosition}
          onChangeText={v => set('desiredPosition', v)}
          placeholder="Contoh: UI/UX Designer, Frontend Developer"
          helper="Akan ditampilkan di samping nama pada CV"
        />

        <InputField label="Nomor Telepon" required value={data.phone}
          onChangeText={v => set('phone', v)} placeholder="+62 812 3456 7890"
          keyboardType="phone-pad" error={errors.phone} />

        <InputField label="Alamat" required value={data.address}
          onChangeText={v => set('address', v)} placeholder="Jl. Contoh No. 1"
          error={errors.address} />

        <View style={styles.row}>
          <View style={styles.half}>
            <InputField label="Kode Pos" value={data.postalCode}
              onChangeText={v => set('postalCode', v)} placeholder="12345"
              keyboardType="numeric" />
          </View>
          <View style={styles.half}>
            <InputField label="Kota" required value={data.city}
              onChangeText={v => set('city', v)} placeholder="Jakarta"
              error={errors.city} />
          </View>
        </View>
      </SectionCard>

      {/* Optional */}
      <TouchableOpacity style={styles.toggleOptional} onPress={() => setShowOptional(v => !v)}>
        <Text style={styles.toggleText}>
          {showOptional ? '▲ Sembunyikan' : '▼ Tampilkan'} Informasi Tambahan (Opsional)
        </Text>
      </TouchableOpacity>

      {showOptional && (
        <SectionCard title="Informasi Tambahan" icon="information-circle">
          <DatePickerField label="Tanggal Lahir" value={data.birthDate}
            onChange={v => set('birthDate', v)} />

          <InputField label="Tempat Lahir" value={data.birthPlace}
            onChangeText={v => set('birthPlace', v)} placeholder="Jakarta" />

          <SelectField label="Jenis Kelamin" value={data.gender}
            options={GENDER_OPTIONS} onChange={v => set('gender', v)} />

          <InputField label="Kebangsaan" value={data.nationality}
            onChangeText={v => set('nationality', v)} placeholder="Indonesia" />

          <SelectField label="Status Pernikahan" value={data.maritalStatus}
            options={MARITAL_OPTIONS} onChange={v => set('maritalStatus', v)} />

          <InputField label="LinkedIn" value={data.linkedin}
            onChangeText={v => set('linkedin', v)} placeholder="linkedin.com/in/username"
            autoCapitalize="none" />

          <InputField label="Website / Portfolio" value={data.website}
            onChangeText={v => set('website', v)} placeholder="https://portfolio.com"
            autoCapitalize="none" />
        </SectionCard>
      )}

      <AppButton title="Lanjut ke Pengalaman →" onPress={handleNext} />
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#f5f7fa' },

  // Language
  langRow: { flexDirection: 'row' },
  langBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 8, borderWidth: 1.5, borderColor: '#ddd',
  },
  langActive: { borderColor: '#0a7ea4', backgroundColor: '#e8f4f8' },
  langActiveText: { color: '#0a7ea4', fontWeight: '600', fontSize: 13 },
  langNote: { fontSize: 11, color: '#aaa', marginTop: 6 },

  // Photo
  photoRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  photoBox: {
    width: 90, height: 112, borderRadius: 10,
    overflow: 'hidden', position: 'relative',
    borderWidth: 2, borderColor: '#0a7ea4',
  },
  photo: { width: '100%', height: '100%' },
  photoEmpty: {
    flex: 1, backgroundColor: '#f0f6fa',
    justifyContent: 'center', alignItems: 'center', gap: 4,
  },
  photoEmptyText: { fontSize: 10, color: '#0a7ea4', textAlign: 'center', fontWeight: '600' },
  photoBadge: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#0a7ea4', width: 24, height: 24,
    borderTopLeftRadius: 8, justifyContent: 'center', alignItems: 'center',
  },
  photoInfo: { flex: 1 },
  photoTipTitle: { fontSize: 12, fontWeight: '700', color: '#333', marginBottom: 4 },
  photoTip: { fontSize: 11, color: '#666', lineHeight: 18 },
  photoBtnRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  photoBtn: {
    flex: 1, backgroundColor: '#0a7ea4',
    paddingVertical: 7, borderRadius: 7, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: 4,
  },
  photoBtnText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  photoBtnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#0a7ea4' },
  photoBtnOutlineText: { color: '#0a7ea4', fontSize: 11, fontWeight: '600' },
  removePhotoBtn: {
    marginTop: 10, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  removePhotoText: { fontSize: 12, color: '#e53e3e', fontWeight: '500' },

  // Pre-fill banner
  prefillBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#f0fdf4', borderRadius: 8, padding: 10,
    marginBottom: 14, borderWidth: 1, borderColor: '#bbf7d0',
  },
  prefillText: { flex: 1, fontSize: 12, color: '#166534', lineHeight: 17 },

  // Layout
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  toggleOptional: { paddingVertical: 12, alignItems: 'center', marginBottom: 12 },
  toggleText: { color: '#0a7ea4', fontSize: 13, fontWeight: '600' },
  bottomSpace: { height: 20 },
});
