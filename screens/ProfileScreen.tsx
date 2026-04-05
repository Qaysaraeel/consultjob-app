import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, TextInput,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getUser, clearUser, updateUser, AuthUser } from '../storage/auth';

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<AuthUser>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof AuthUser, string>>>({});

  useFocusEffect(
    useCallback(() => {
      getUser().then(u => {
        setUser(u);
        if (u) setForm(u);
      });
    }, [])
  );

  const set = (key: keyof AuthUser, val: string) =>
    setForm(prev => ({ ...prev, [key]: val }));

  const validate = () => {
    const e: typeof errors = {};
    if (!form.firstName?.trim()) e.firstName = 'Wajib diisi';
    if (!form.lastName?.trim()) e.lastName = 'Wajib diisi';
    if (!form.phone?.trim()) e.phone = 'Wajib diisi';
    if (!form.address?.trim()) e.address = 'Wajib diisi';
    if (!form.city?.trim()) e.city = 'Wajib diisi';
    if (!form.postalCode?.trim()) e.postalCode = 'Wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || !user) return;
    const updated: AuthUser = { ...user, ...form } as AuthUser;
    await updateUser(updated);
    setUser(updated);
    setEditing(false);
    Alert.alert('Berhasil', 'Profil berhasil diperbarui.');
  };

  const handleLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar', style: 'destructive',
        onPress: handleLogoutConfirm,
      },
    ]);
  };

  const handleLogoutConfirm = async () => {
    try {
      console.log('Logging out...');
      await clearUser();
      console.log('Session cleared');
      // Add small delay to ensure storage is cleared
      await new Promise(resolve => setTimeout(resolve, 100));
      console.log('Navigating to login');
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Gagal logout');
    }
  };

  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  const joinDate = new Date(user.createdAt).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil Saya</Text>
        <TouchableOpacity
          onPress={() => editing ? handleSave() : setEditing(true)}
          style={styles.editBtn}
        >
          <Text style={styles.editText}>{editing ? 'Simpan' : 'Edit'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar & Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.fullName}>{fullName}</Text>
          <View style={styles.rolePill}>
            <Ionicons
              name={user.role === 'jobseeker' ? 'person' : 'briefcase'}
              size={16}
              color="#0a7ea4"
            />
            <Text style={styles.roleText}>
              {user.role === 'jobseeker' ? 'Job Seeker' : 'Perusahaan'}
            </Text>
          </View>
          <Text style={styles.joinDate}>Bergabung sejak {joinDate}</Text>
        </View>

        {/* Data Akun — read only */}
        <View style={styles.card}>
          <View style={styles.cardTitleContainer}>
            <Ionicons name="lock-closed" size={16} color="#0a7ea4" />
            <Text style={styles.cardTitle}>Data Akun</Text>
          </View>
          <InfoRow label="Email" value={user.email} />
        </View>

        {/* Data Pribadi */}
        <View style={styles.card}>
          <View style={styles.cardTitleContainer}>
            <Ionicons name="person" size={16} color="#0a7ea4" />
            <Text style={styles.cardTitle}>Data Pribadi</Text>
          </View>

          {editing ? (
            <>
              <View style={styles.row}>
                <View style={styles.half}>
                  <Field label="Nama Depan" value={form.firstName ?? ''}
                    onChangeText={v => set('firstName', v)} error={errors.firstName} />
                </View>
                <View style={styles.half}>
                  <Field label="Nama Belakang" value={form.lastName ?? ''}
                    onChangeText={v => set('lastName', v)} error={errors.lastName} />
                </View>
              </View>
              <Field label="Nomor Telepon" value={form.phone ?? ''}
                onChangeText={v => set('phone', v)} keyboardType="phone-pad"
                error={errors.phone} />
              <Field label="Alamat" value={form.address ?? ''}
                onChangeText={v => set('address', v)} error={errors.address} />
              <View style={styles.row}>
                <View style={styles.half}>
                  <Field label="Kota" value={form.city ?? ''}
                    onChangeText={v => set('city', v)} error={errors.city} />
                </View>
                <View style={styles.half}>
                  <Field label="Kode Pos" value={form.postalCode ?? ''}
                    onChangeText={v => set('postalCode', v)} keyboardType="numeric"
                    error={errors.postalCode} />
                </View>
              </View>

              <TouchableOpacity style={styles.cancelBtn} onPress={() => {
                setForm(user);
                setEditing(false);
                setErrors({});
              }}>
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <InfoRow label="Nama Depan" value={user.firstName} />
              <InfoRow label="Nama Belakang" value={user.lastName} />
              <InfoRow label="Nomor Telepon" value={user.phone} />
              <InfoRow label="Alamat" value={user.address} />
              <InfoRow label="Kota" value={user.city} />
              <InfoRow label="Kode Pos" value={user.postalCode} last />
            </>
          )}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogoutConfirm}>
          <View style={styles.logoutContent}>
            <Ionicons name="log-out-outline" size={16} color="#ef4444" />
            <Text style={styles.logoutText}>Keluar dari Akun</Text>
          </View>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[infoStyles.row, !last && infoStyles.border]}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value || '—'}</Text>
    </View>
  );
}

function Field({
  label, value, onChangeText, keyboardType, error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: any;
  error?: string;
}) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      <TextInput
        style={[fieldStyles.input, error ? fieldStyles.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholderTextColor="#bbb"
        placeholder={label}
      />
      {error ? <Text style={fieldStyles.error}>{error}</Text> : null}
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f6fa' },

  header: {
    backgroundColor: '#0a7ea4',
    paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  editBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
  },
  editText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  scroll: { padding: 20 },

  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#0a7ea4', justifyContent: 'center', alignItems: 'center',
    elevation: 4, shadowColor: '#0a7ea4', shadowOpacity: 0.35, shadowRadius: 10,
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  fullName: { fontSize: 20, fontWeight: '800', color: '#111' },
  rolePill: {
    marginTop: 6, backgroundColor: '#e8f4f8',
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  roleText: { fontSize: 12, color: '#0a7ea4', fontWeight: '600' },
  joinDate: { fontSize: 11, color: '#aaa', marginTop: 6 },

  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    marginBottom: 14, elevation: 1,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6,
  },
  cardTitleContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 13, fontWeight: '700', color: '#0a7ea4',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },

  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },

  cancelBtn: {
    marginTop: 4, paddingVertical: 10, borderRadius: 8,
    borderWidth: 1, borderColor: '#ddd', alignItems: 'center',
  },
  cancelText: { color: '#888', fontSize: 13, fontWeight: '600' },

  logoutBtn: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#fee2e2',
  },
  logoutContent: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  logoutText: { color: '#ef4444', fontSize: 14, fontWeight: '700' },
});

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 11,
  },
  border: { borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  label: { fontSize: 13, color: '#888', flex: 1 },
  value: { fontSize: 13, color: '#111', fontWeight: '600', flex: 2, textAlign: 'right' },
});

const fieldStyles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: '#555', marginBottom: 4 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 9,
    fontSize: 14, color: '#111', backgroundColor: '#fafafa',
  },
  inputError: { borderColor: '#ef4444' },
  error: { fontSize: 11, color: '#ef4444', marginTop: 2 },
});
