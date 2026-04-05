import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { getUser } from '../storage/auth';
import { View, ActivityIndicator } from 'react-native';

export default function IndexPage() {
  const router = useRouter();

  useEffect(() => {
    getUser().then(user => {
      router.replace(user ? '/(main)' : '/auth/login');
    });
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2F2F7' }}>
      <ActivityIndicator size="large" color="#0a7ea4" />
    </View>
  );
}
