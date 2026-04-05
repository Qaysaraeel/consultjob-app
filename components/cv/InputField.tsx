import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';

interface Props extends TextInputProps {
  label: string;
  helper?: string;
  error?: string;
  required?: boolean;
}

export default function InputField({ label, helper, error, required, style, ...props }: Props) {
  return (
    <View style={s.wrapper}>
      {label ? (
        <Text style={s.label}>
          {label}{required && <Text style={s.req}> *</Text>}
        </Text>
      ) : null}
      {helper ? <Text style={s.helper}>{helper}</Text> : null}
      <TextInput
        style={[
          s.input,
          props.multiline && s.multiline,
          error ? s.inputError : null,
          style,
        ]}
        placeholderTextColor="#C7C7CC"
        {...props}
      />
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrapper:    { marginBottom: 12 },
  label:      { fontSize: 13, fontWeight: '500', color: '#3C3C43', marginBottom: 6 },
  req:        { color: '#FF3B30' },
  helper:     { fontSize: 11, color: '#8E8E93', marginBottom: 6, lineHeight: 15 },
  input: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 15, color: '#1C1C1E',
    borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent',
  },
  multiline:  { minHeight: 88, textAlignVertical: 'top', paddingTop: 11 },
  inputError: { borderColor: '#FF3B30', borderWidth: 1 },
  error:      { color: '#FF3B30', fontSize: 11, marginTop: 4 },
});
