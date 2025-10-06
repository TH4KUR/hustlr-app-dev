import { Separator } from '@/components/separator';
import { useOnboardingStore, UserRole } from '@/hooks/use-onboarding-store';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'role' | 'login';

export default function AuthScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('role');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const { setUserRole, setUser, userRole } = useOnboardingStore();

  const handleRoleSelect = (role: UserRole) => {
    setUserRole(role);
    setActiveTab('login');
    setErrorMessage(null);
  };

  const handleLogin = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      // Validate inputs
      if (!email || !password) {
        setErrorMessage('Please enter both email and password');
        return;
      }

      // Step 1: Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !authData?.user) {
        setErrorMessage(authError?.message || 'Authentication failed. Please try again.');
        return;
      }

      const user = authData.user;

      // Step 2: Role-specific verification
      if (userRole === 'freelancer') {
        // For freelancers: Check vetting status
        const { data: vettingData, error: vettingError } = await supabase
          .from('vettingapplications')
          .select('id, status, name, email, currentStage')
          .eq('email', user.email)
          .single();

        if (vettingError || !vettingData) {
          await supabase.auth.signOut();
          setErrorMessage('No vetting application found. Please apply on our website first.');
          return;
        }

        // Check if vetting status is accepted - only "accepted" status can login
        if (vettingData.status !== 'accepted') {
          await supabase.auth.signOut();
          
          // Provide specific error messages based on application status
          const statusMessages: Record<string, string> = {
            'not_completed': 'Please complete your vetting application (Round 1).',
            'under_review': 'Your Round 1 application is under review. Please wait for approval.',
            'round_2_eligible': 'Please complete Round 2 of the vetting process.',
            'round_2_project_selected': 'Please submit your Round 2 project.',
            'round_2_under_review': 'Your Round 2 submission is under review. Please wait for approval.',
            'rejected': 'Your application was not accepted. Please contact support for more information.'
          };
          
          setErrorMessage(
            statusMessages[vettingData.status || ''] || 
            'Your application is not yet approved. Please contact support.'
          );
          return;
        }

        // Check if student profile exists
        const { data: studentProfile, error: profileError } = await supabase
          .from('student_profiles')
          .select('id, name, authId')
          .eq('authId', user.id)
          .single();
        console.log(`student profile reponse: ${studentProfile} error: ${profileError?.message}`)

        if (profileError || !studentProfile) {
          await supabase.auth.signOut();
          setErrorMessage('Student profile not found. Please contact support.');
          return;
        }

        // Success - store user data
        setUser(user.email || email, 'freelancer', user.id);
        router.replace('/(main)/swipescreen');

      } else if (userRole === 'client') {
        // For clients: Check if client profile exists
        const { data: clientData, error: clientError } = await supabase
          .from('clients')
          .select('id, name, email, verified')
          .eq('email', user.email)
          .single();

        if (clientError || !clientData) {
          await supabase.auth.signOut();
          setErrorMessage('No client account found. Please register on our website first.');
          return;
        }

        // Success - store user data
        setUser(user.email || email, 'client', user.id);
        router.replace('/(main)/swipescreen');
      }

    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage(
        error instanceof Error 
          ? error.message 
          : 'An unexpected error occurred. Please try again.'
      );
      await supabase.auth.signOut().catch(() => {});
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (activeTab === 'login') {
      setActiveTab('role');
      setErrorMessage(null);
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/welcome');
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <Pressable
            onPress={handleBack}
            className="self-start bg-zinc-800 rounded-xl py-1.5 px-4 ml-4 mt-4 active:opacity-70"
          >
            <Text className="text-white text-base font-palatino font-semibold">Back</Text>
          </Pressable>

          {/* Spacer */}

          {activeTab === 'role' ? (
            /* Role Selection View */
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-white text-4xl font-palatino font-normal text-center py-12">
                hustlr
              </Text>
              
              <Separator className="w-16 mx-auto mt-2 mb-10" />
              
              <Text className="text-white text-xl font-palatino font-normal text-center mb-12 leading-10">
                ready to get back to hustlr?
              </Text>
              
              <View className="w-full items-center mb-10">
                <Pressable
                  onPress={() => handleRoleSelect('freelancer')}
                  className="bg-white rounded-xl py-3.5 px-12 my-2.5 w-56 items-center active:opacity-80"
                >
                  <Text className="text-black text-xl font-palatino font-normal">freelancer</Text>
                </Pressable>
                
                <Pressable
                  onPress={() => handleRoleSelect('client')}
                  className="bg-white rounded-xl py-3.5 px-12 my-2.5 w-56 items-center active:opacity-80"
                >
                  <Text className="text-black text-xl font-palatino font-normal">client</Text>
                </Pressable>
              </View>
              
              <Separator className="w-16 mx-auto mt-9 mb-10" />
              
              <Text className="text-gray-400 text-lg font-palatino font-normal text-center mb-12 leading-10">
                select your account role to proceed
              </Text>
            </View>
          ) : (
            /* Login View */
            <>
          <View className="h-32" />

              <Text className="text-white text-3xl font-palatino font-normal text-center mb-5">
                    {(userRole ? userRole[0].toUpperCase() + userRole.slice(1) : '') + ' Login'}
              </Text>
              
              <Text className="text-white/80 text-lg font-sans text-center mb-9 px-6 leading-5">
                Ensure that these credentials match the ones you used to get verified on the website.
              </Text>
              
              {/* Login Card */}
              <View className="bg-zinc-900 rounded-lg p-8 items-center mx-4 mt-8 border border-zinc-800 shadow-2xl relative overflow-visible">
                {/* Logo Circle */}
                <View className="absolute -top-11 self-center z-10">
                  <View className="w-24 h-24 rounded-full bg-zinc-900 items-center justify-center border border-zinc-800 shadow-xl">
                    <Text className="text-white text-2xl font-normal">hustlr</Text>
                  </View>
                </View>
                
                {/* Role Badge */}
                <View className="mt-8 mb-6">
                  <Text className="text-white/90 text-base uppercase tracking-wider">
                    {userRole}
                  </Text>
                </View>

                {/* Error Message */}
                {errorMessage && (
                  <View className="w-full mb-4 bg-red-900/30 border border-red-500/50 rounded-xl p-4">
                    <Text className="text-red-400 text-sm text-center font-inter-medium">
                      {errorMessage}
                    </Text>
                  </View>
                )}
                
                {/* Email Input */}
                <View className="w-full mb-4">
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    defaultValue='max910payne@gmail.com'
                    className="w-full h-12 rounded-3xl px-5 text-base bg-zinc-700 text-white font-bold"
                    placeholder="Email"
                    placeholderTextColor="#fff"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
                
                {/* Password Input */}
                <View className="w-full relative mb-7">
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    defaultValue='asd123456'
                    className="w-full h-12 rounded-3xl px-5 pr-14 text-base bg-zinc-700 text-white font-bold"
                    placeholder="Password"
                    placeholderTextColor="#fff"
                    secureTextEntry={!showPassword}
                  />
                  <Pressable
                    onPress={() => setShowPassword(prev => !prev)}
                    className="absolute right-4 top-3 p-1"
                  >
                    <Text className="text-white text-sm">
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </Pressable>
                </View>
                
                {/* Login Button */}
                <Pressable
                  onPress={handleLogin}
                  disabled={loading}
                  className="bg-gray-300 rounded-3xl py-3 px-8 items-center w-full shadow-lg active:opacity-80"
                  style={{ opacity: loading ? 0.8 : 1 }}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#222" />
                  ) : (
                    <Text className="text-zinc-800 text-base font-bold">Login</Text>
                  )}
                </Pressable>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
