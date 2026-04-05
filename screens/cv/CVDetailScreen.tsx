import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import CVPreview from '../../components/cv/CVPreview';
import { getCVById, deleteCV } from '../../storage/cv';
import { shareAsText, shareAsWord } from '../../services/cvExport';
import { FullCV } from '../../types/cv';

export default function CVDetailScreen() {
  const router = useRouter();
  const { cvId } = useLocalSearchParams<{ cvId: string }>();
  const [cv, setCv]           = useState<FullCV | null>(null);
  const [exporting, setExporting] = useState<'word' | 'text' | null>(null);

  useEffect(() => {
    if (cvId) getCVById(cvId).then(setCv);
  }, [cvId]);

  const handleEdit = () => {
    router.push({
      pathname: '/jobseeker/cv-builder',
      params: { cvId },
    } as any);
  };

  const handleDelete = () => {
    if (!cvId) {
      Alert.alert('Error', 'CV ID tidak ditemukan');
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

  const handleExportWord = async () => {
    if (!cv) return;
    setExporting('word');
    try { await shareAsWord(cv); }
    catch { Alert.alert('Gagal', 'Tidak dapat mengekspor file Word.'); }
    setExporting(null);
  };

  const handleExportText = async () => {
    if (!cv) return;
    setExporting('text');
    try { await shareAsText(cv); }
    catch { Alert.alert('Gagal', 'Tidak dapat membagikan CV.'); }
    setExporting(null);
  };

  if (!cv) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0a7ea4" />
      </View>
    );
  }

  const name     = `${cv.personal.firstName} ${cv.personal.lastName}`.trim();
  const position = cv.personal.desiredPosition || 'CV';

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#1C1C1E" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName} numberOfLines={1}>{name}</Text>
          <Text style={styles.headerPos}  numberOfLines={1}>{position}</Text>
        </View>
        
        {/* Action Buttons */}
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={handleEdit}
          activeOpacity={0.7}
        >
          <Ionicons name="create-outline" size={18} color="#0a7ea4" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={handleDelete}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* CV Preview */}
      <View style={styles.previewWrapper}>
        <CVPreview cv={cv} />
      </View>

      {/* Bottom Export Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.exportBtn, styles.exportWord, exporting === 'word' && styles.disabled]}
          onPress={handleExportWord}
          disabled={exporting !== null}
          activeOpacity={0.85}
        >
          {exporting === 'word'
            ? <ActivityIndicator size="small" color="#fff" />
            : <>
                <Ionicons name="document-outline" size={16} color="#fff" />
                <Text style={styles.exportWordText}>Export Word</Text>
              </>
          }
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.exportBtn, styles.exportShare, exporting === 'text' && styles.disabled]}
          onPress={handleExportText}
          disabled={exporting !== null}
          activeOpacity={0.85}
        >
          {exporting === 'text'
            ? <ActivityIndicator size="small" color="#0a7ea4" />
            : <>
                <Ionicons name="share-outline" size={16} color="#0a7ea4" />
                <Text style={styles.exportShareText}>Bagikan</Text>
              </>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  loading:   { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 52, paddingBottom: 12, paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA',
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1 },
  headerName: { fontSize: 15, fontWeight: '700', color: '#1C1C1E' },
  headerPos:  { fontSize: 12, color: '#8E8E93', marginTop: 1 },
  actionBtn: {
    padding: 8,
  },

  previewWrapper: {
    flex: 1, margin: 12, borderRadius: 10, overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },

  bottomBar: {
    flexDirection: 'row', gap: 10,
    padding: 16, backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E5EA',
  },
  exportBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6,
    paddingVertical: 12, borderRadius: 12,
  },
  exportWord:      { backgroundColor: '#0a7ea4' },
  exportWordText:  { color: '#fff', fontWeight: '600', fontSize: 14 },
  exportShare:     { borderWidth: 1.5, borderColor: '#0a7ea4' },
  exportShareText: { color: '#0a7ea4', fontWeight: '600', fontSize: 14 },
  disabled:        { opacity: 0.5 },
});
