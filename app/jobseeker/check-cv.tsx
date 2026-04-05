import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { getFullCV } from '../../storage/cv';
import { View, ActivityIndicator } from 'react-native';

export default function CheckCVPage() {
  const router = useRouter();

  useEffect(() => {
    getFullCV().then(cv => {
      router.replace(cv ? '/jobseeker/jobs' : '/jobseeker/cv-builder');
    });
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#0a7ea4" />
    </View>
  );
}
