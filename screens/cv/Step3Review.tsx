import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { FullCV } from '../../types/cv';
import CVPreview from '../../components/cv/CVPreview';
import { shareAsText, shareAsWord } from '../../services/cvExport';
import { saveFullCV } from '../../storage/cv';

interface Props {
  cv: FullCV;
  onBack: () => void;
  onDone: () => void;
}

export default function Step3Review({ cv, onBack, onDone }: Props) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState<'word' | 'text' | null>(null);

  // Auto-save saat masuk step 3
  useEffect(() => {
    (async () => {
      setSaving(true);
      await saveFullCV(cv);
      setSaving(false);
      setSaved(true);
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await saveFullCV(cv);
    setSaving(false);
    setSaved(true);
    Alert.alert('Tersimpan', 'CV kamu berhasil disimpan dan bisa diedit kapan saja.');
  };

  const handleExportWord = async () => {
    setExporting('word');
    try {
      await shareAsWord(cv);
    } catch (e) {
      Alert.alert('Gagal', 'Tidak dapat mengekspor file Word.');
    }
    setExporting(null);
  };

  const handleExportText = async () => {
    setExporting('text');
    try {
      await shareAsText(cv);
    } catch (e) {
      Alert.alert('Gagal', 'Tidak dapat membagikan CV.');
    }
    setExporting(null);
  };

  return (
    <View style={styles.container}>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← Edit</Text>
        </TouchableOpacity>
        <Text style={styles.barTitle}>Preview CV</Text>
        <TouchableOpacity style={styles.doneBtn} onPress={onDone}>
          <Text style={styles.doneText}>Selesai</Text>
        </TouchableOpacity>
      </View>

      {/* Save status */}
      <View style={[styles.statusBar, saved ? styles.statusSaved : styles.statusPending]}>
        {saving
          ? <ActivityIndicator size="small" color="#0a7ea4" style={{ marginRight: 6 }} />
          : <Text style={styles.statusIcon}>{saved ? '✓' : '⏳'}</Text>
        }
        <Text style={styles.statusText}>
          {saving ? 'Menyimpan...' : saved ? 'CV tersimpan — bisa diedit kapan saja' : 'Belum tersimpan'}
        </Text>
      </View>

      {/* CV Preview */}
      <View style={styles.previewWrapper}>
        <CVPreview cv={cv} />
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        {/* Simpan manual */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.btnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>
            {saving ? 'Menyimpan...' : 'Simpan CV'}
          </Text>
        </TouchableOpacity>

        {/* Export row */}
        <View style={styles.exportRow}>
          <TouchableOpacity
            style={[styles.exportBtn, styles.exportWord, exporting === 'word' && styles.btnDisabled]}
            onPress={handleExportWord}
            disabled={exporting !== null}
          >
            {exporting === 'word'
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={styles.exportWordText}>Export Word (.rtf)</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.exportBtn, styles.exportText, exporting === 'text' && styles.btnDisabled]}
            onPress={handleExportText}
            disabled={exporting !== null}
          >
            {exporting === 'text'
              ? <ActivityIndicator size="small" color="#0a7ea4" />
              : <Text style={styles.exportTextText}>Export Teks</Text>
            }
          </TouchableOpacity>
        </View>

        <Text style={styles.exportNote}>
          Word (.rtf) bisa dibuka di Microsoft Word, Google Docs, dan WPS Office
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },

  actionBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  backBtn: { padding: 4 },
  backText: { color: '#0a7ea4', fontSize: 14, fontWeight: '600' },
  barTitle: { fontSize: 15, fontWeight: '700', color: '#111' },
  doneBtn: {
    backgroundColor: '#0a7ea4', paddingHorizontal: 14,
    paddingVertical: 6, borderRadius: 20,
  },
  doneText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  statusBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 7, paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  statusSaved: { backgroundColor: '#f0fdf4', borderBottomColor: '#bbf7d0' },
  statusPending: { backgroundColor: '#fffbeb', borderBottomColor: '#fde68a' },
  statusIcon: { fontSize: 13, marginRight: 6 },
  statusText: { fontSize: 12, color: '#444', fontWeight: '500' },

  previewWrapper: {
    flex: 1, margin: 12, borderRadius: 8, overflow: 'hidden',
    borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff',
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6,
  },

  bottomBar: {
    padding: 14, backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#eee', gap: 10,
  },

  saveBtn: {
    backgroundColor: '#0a7ea4', padding: 13,
    borderRadius: 10, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  exportRow: { flexDirection: 'row', gap: 10 },
  exportBtn: {
    flex: 1, padding: 11, borderRadius: 10, alignItems: 'center',
    justifyContent: 'center', minHeight: 44,
  },
  exportWord: { backgroundColor: '#1d4ed8' },
  exportWordText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  exportText: { borderWidth: 1.5, borderColor: '#0a7ea4' },
  exportTextText: { color: '#0a7ea4', fontWeight: '600', fontSize: 13 },

  btnDisabled: { opacity: 0.5 },
  exportNote: { fontSize: 10, color: '#aaa', textAlign: 'center' },
});
