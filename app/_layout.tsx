import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export const unstable_settings = {
  initialRouteName: '(main)',
};

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="auth/company-register" />
        <Stack.Screen name="(main)" />
        <Stack.Screen
          name="jobseeker/cv-builder"
          options={{ headerShown: true, title: 'Bikin CV', headerBackVisible: false }}
        />
        <Stack.Screen
          name="jobseeker/cv-detail"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="jobseeker/result"
          options={{ headerShown: true, title: 'Hasil Analisis', headerBackTitle: 'Kembali' }}
        />
        <Stack.Screen name="jobseeker/check-cv" />
        <Stack.Screen name="company/dashboard" />
        <Stack.Screen
          name="company/post-job"
          options={{ headerShown: true, title: 'Buat Lowongan', headerBackTitle: 'Kembali' }}
        />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
