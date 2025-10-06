import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function Index() {
  const { hasCompletedOnboarding, setUser } = useOnboardingStore();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const navigateToAuth = useCallback(() => {
    setTimeout(() => {
      if (hasCompletedOnboarding) {
        router.replace('/auth');
      } else {
        router.replace('/welcome');
      }
    }, 100);
  }, [hasCompletedOnboarding]);

  const checkAuthStatus = useCallback(async () => {
    try {
      // check for session
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session check error:', error);
        navigateToAuth();
        return;
      }

      if (session?.user) {
        const user = session.user;
        
        const storedRole = useOnboardingStore.getState().userRole;
        
        if (storedRole === 'freelancer') {
          // verify profile
          const { data: studentProfile } = await supabase
            .from('student_profiles')
            .select('id, name')
            .eq('authId', user.id)
            .single();

          if (studentProfile) {
            setUser(user.email || '', 'freelancer', user.id);
            router.replace('/(main)/swipescreen');
            return;
          }
        } else if (storedRole === 'client') {
          const { data: clientData } = await supabase
            .from('clients')
            .select('id, name')
            .eq('email', user.email)
            .single();

          if (clientData) {
            setUser(user.email || '', 'client', user.id);
            router.replace('/(main)/swipescreen');
            return;
          }
        } else {
          // No role stored, try to determine from database
          const [studentCheck, clientCheck] = await Promise.all([
            supabase.from('student_profiles').select('id').eq('authId', user.id).single(),
            supabase.from('clients').select('id').eq('email', user.email).single(),
          ]);

          if(studentCheck && clientCheck) {
            // logout if both profiles exist
            await supabase.auth.signOut();
            navigateToAuth();
            return;
          }

          if (studentCheck.data) {
            setUser(user.email || '', 'freelancer', user.id);
            router.replace('/(main)/swipescreen');
            return;
          } else if (clientCheck.data) {
            setUser(user.email || '', 'client', user.id);
            router.replace('/(main)/swipescreen');
            return;
          }
        }
      }
      
      navigateToAuth();
    } catch (error) {
      console.error('Auth check error:', error);
      navigateToAuth();
    } finally {
      setIsCheckingAuth(false);
    }
  }, [setUser, navigateToAuth]);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  return (
    <View className="flex-1 bg-black items-center justify-center">
      <ActivityIndicator size="large" color="#ffffff" />
      {isCheckingAuth && (
        <Text className="text-gray-400 text-sm font-inter-regular mt-4">
          Checking authentication...
        </Text>
      )}
    </View>
  );
}
