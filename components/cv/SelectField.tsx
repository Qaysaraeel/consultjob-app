import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  label: string;
  value: string;
  options: string[];
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
}

export default function SelectField({ label, value, options, onChange, placeholder, required }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={s.wrapper}>
      {label ? (
        <Text style={s.label}>
          {label}{required && <Text style={s.req}> *</Text>}
        </Text>
      ) : null}

      <TouchableOpacity style={s.selector} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <Text style={[s.selectorText, !value && s.placeholder]}>
          {value || placeholder || 'Pilih...'}
        </Text>
        <Ionicons name="chevron-down" size={14} color="#8E8E93" />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide">
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <TouchableOpacity style={s.sheet} activeOpacity={1} onPress={() => {}}>
            <View style={s.handle} />
            <Text style={s.sheetTitle}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={item => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[s.option, item === value && s.optionActive]}
                  onPress={() => { onChange(item); setOpen(false); }}
                >
                  <Text style={[s.optionText, item === value && s.optionTextActive]}>
                    {item}
                  </Text>
                  {item === value && (
                    <Ionicons name="checkmark" size={16} color="#0a7ea4" />
                  )}
                </TouchableOpacity>
              )}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  wrapper:      { marginBottom: 12 },
  label:        { fontSize: 13, fontWeight: '500', color: '#3C3C43', marginBottom: 6 },
  req:          { color: '#FF3B30' },
  selector: {
    backgroundColor: '#F2F2F7', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  selectorText: { fontSize: 15, color: '#1C1C1E', flex: 1 },
  placeholder:  { color: '#C7C7CC' },
  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 16, maxHeight: 400,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: '#E5E5EA', alignSelf: 'center', marginBottom: 14,
  },
  sheetTitle:       { fontSize: 15, fontWeight: '600', color: '#1C1C1E', marginBottom: 8 },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F2F2F7',
  },
  optionActive:     {},
  optionText:       { fontSize: 15, color: '#1C1C1E' },
  optionTextActive: { color: '#0a7ea4', fontWeight: '600' },
});
