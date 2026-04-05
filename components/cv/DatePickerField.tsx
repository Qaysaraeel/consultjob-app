import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import SelectField from './SelectField';

interface Props {
  label: string;
  value: string;
  onChange: (val: string) => void;
  /** 'full' = hari/bulan/tahun (default), 'month-year' = bulan/tahun saja */
  mode?: 'full' | 'month-year';
}

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
];
const MONTH_CODES = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];

const monthCode = (m: string) => {
  const idx = MONTHS.indexOf(m);
  return idx >= 0 ? MONTH_CODES[idx] : '';
};

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 60 }, (_, i) => String(currentYear - i));

export default function DatePickerField({ label, value, onChange, mode = 'full' }: Props) {
  const parseInitial = () => {
    if (!value) return { day: '', month: '', year: '' };
    const parts = value.split('-');
    const y = parts[0] ?? '';
    const mm = parts[1] ?? '';
    const d = parts[2] ?? '';
    const monthIdx = MONTH_CODES.indexOf(mm);
    const monthName = monthIdx >= 0 ? MONTHS[monthIdx] : '';
    return {
      day: d,
      month: monthName,
      year: y,
    };
  };

  const init = parseInitial();
  const [day, setDay] = useState(init.day);
  const [month, setMonth] = useState(init.month);
  const [year, setYear] = useState(init.year);

  useEffect(() => {
    const mm = monthCode(month);
    if (mode === 'month-year') {
      if (month && year) onChange(`${year}-${mm}`);
      else onChange('');
    } else {
      if (day && month && year) onChange(`${year}-${mm}-${day}`);
      else onChange('');
    }
  }, [day, month, year]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {mode === 'full' && (
          <View style={styles.day}>
            <SelectField label="Tgl" value={day} options={DAYS}
              onChange={setDay} placeholder="DD" />
          </View>
        )}
        <View style={mode === 'full' ? styles.month : styles.monthWide}>
          <SelectField label="Bulan" value={month} options={MONTHS}
            onChange={setMonth} placeholder="Bulan" />
        </View>
        <View style={styles.year}>
          <SelectField label="Tahun" value={year} options={YEARS}
            onChange={setYear} placeholder="YYYY" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: '#222', marginBottom: 2 },
  row: { flexDirection: 'row', gap: 8 },
  day: { flex: 1 },
  month: { flex: 2.5 },
  monthWide: { flex: 2 },
  year: { flex: 1.5 },
});
