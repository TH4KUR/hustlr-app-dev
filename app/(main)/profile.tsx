import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { CaretRight, Star } from 'react-native-phosphor';
import { SafeAreaView } from 'react-native-safe-area-context';

interface StudentProfile {
  id: number;
  name: string;
  bio: string;
  skillset: string;
  projectscompleted: number;
  rating: number;
  authId: string;
}

export default function ProfileScreen() {
  const { userEmail, userRole, userId, resetOnboarding } = useOnboardingStore();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [ongoingProjects, setOngoingProjects] = useState<any[]>([]);
  const [completedProjects, setCompletedProjects] = useState<any[]>([]);

  useEffect(() => {
    if (userRole === 'freelancer' && userId) {
      fetchProfileData();
    } else {
      setLoading(false);
    }
  }, [userId, userRole]);

  const fetchProfileData = async () => {
    try {
      
      const { data: studentData, error: profileError } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('authId', userId)
        .single();

      if (profileError) throw profileError;
      setProfile(studentData);

      
      const { data: matches, error: matchesError } = await supabase
        .from('matches')
        .select('projectid, client_swipe, student_swipe')
        .eq('studentid', studentData.id);

      if (!matchesError && matches) {
        const projectIds = matches.map(m => m.projectid);
        
        
        const { data: projects, error: projectsError } = await supabase
          .from('projects')
          .select('*')
          .in('id', projectIds);

        if (!projectsError && projects) {
          
          const ongoing = projects.filter(p => p.status === 'ongoing');
          const completed = projects.filter(p => p.status === 'completed');
          
          setOngoingProjects(ongoing);
          setCompletedProjects(completed);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      resetOnboarding();
      router.replace('/welcome');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 justify-center items-center">
        <ActivityIndicator size="large" color="#000" />
      </SafeAreaView>
    );
  }

  const displayName = profile?.name || userEmail?.split('@')[0] || 'User';
  const totalProjects = profile?.projectscompleted || 0;
  const rating = profile?.rating || 0;
  const reviewCount = Math.floor(totalProjects * 0.6);

  return (
    <SafeAreaView className="flex-1 bg-gray-50 pt-4" edges={['top']}>
      <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row justify-between items-center mt-5 mb-2.5">
          <View className="flex-row items-center gap-2.5">
            <Text className="text-3xl font-palatino-medium text-black">
              Hi {displayName}
            </Text>
            <View className="bg-teal-100 px-3 py-2 rounded-xl">
              <Text className="text-xs text-teal-800 font-inter-medium">
                {userRole === 'freelancer' ? 'Freelancer' : 'Client'}
              </Text>
            </View>
          </View>
          {/* <TouchableOpacity className="flex-row items-center gap-1">
            <PencilSimple size={16} color="#666" />
            <Text className="text-xs text-gray-600 font-inter-regular">Edit Profile</Text>
          </TouchableOpacity> */}
        </View>
        {/* Welcome Message */}
        <Text className="text-sm text-gray-600 mb-5 font-inter-regular">
          Welcome to your Hustlr Dashboard
        </Text>

            <View className="h-px bg-gray-300 mb-4" />

        {/* Profile Section */}
        <View className="mb-6">
          <Text className="text-xl font-inter-semibold text-black mb-1">
            Profile
          </Text>
          <Text className="text-sm text-gray-600 mb-3 font-inter-regular">
            Your Hustlr identity
          </Text>
          <TouchableOpacity className="bg-gray-100 border border-gray-300 p-4 rounded-xl flex-row justify-between items-center" onPress={() => router.push('/editprofile')}>
            <View>
              <Text className="text-base font-inter-medium text-black mb-1">
                Review/Edit Your Swipe Card
              </Text>
              <Text className="text-sm text-gray-600 font-inter-regular">
                See how your profile looks to clients
              </Text>
            </View>
            <CaretRight size={24} color="#666" />
          </TouchableOpacity>
        </View>
            <View className="h-px bg-gray-300 mb-4" />

        {/* Earnings Section */}
        <View className="mb-6">
          <Text className="text-xl font-inter-semibold text-black mb-1">
            Earnings
          </Text>
          <Text className="text-sm text-gray-600 mb-3 font-inter-regular">
            Track your hustle earnings
          </Text>
          <View className="bg-black p-5 rounded-2xl">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-sm text-white font-inter-regular">Total Earnings</Text>
              <TouchableOpacity className="flex-row items-center gap-1">
                <Text className="text-sm text-white font-inter-regular">Manage</Text>
                <CaretRight size={16} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text className="text-3xl font-inter-bold text-white mb-4">
              ₹0
            </Text>
            <View className="h-px bg-zinc-700 my-3" />
            <TouchableOpacity className="py-2 flex-row items-center gap-2">
              <Text className="text-sm text-white font-inter-regular">Payment Setup</Text>
              <CaretRight size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity className="py-2 flex-row items-center gap-2">
              <Text className="text-sm text-white font-inter-regular">Withdraw Funds</Text>
              <CaretRight size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
            <View className="h-px bg-gray-300 mb-4" />

        {/* Gigs Section */}
        <View className="mb-6">
          <Text className="text-xl font-inter-semibold text-black mb-1">
            Gigs
          </Text>
          <Text className="text-sm text-gray-600 mb-3 font-inter-regular">
            Hustle summary
          </Text>
          <View className="flex-row gap-3 h-[180px]">
            <View className="flex-1 bg-black p-4 rounded-2xl justify-between">
              <Text className="text-lg text-gray-300 mb-1 font-inter-medium">Projects</Text>
              <Text className="text-3xl font-inter-bold text-white">
                {totalProjects}
              </Text>
            </View>
            <View className="flex-1 gap-3">
              <View className="flex-1 border-gray-300 bg-gray-100 border p-4 rounded-2xl justify-between">
                <Text className="text-base text-gray-800 mb-1 font-inter-medium">Ratings</Text>
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-2xl font-inter-bold text-black">
                    {rating > 0 ? rating.toFixed(1) : '0.0'}
                  </Text>
                  <Star size={20} color="#fbbf24" weight="fill" />
                </View>
              </View>
              <View className="flex-1 border-gray-300 bg-gray-100 border p-4 rounded-2xl justify-between">
                <View className="flex-row justify-between items-center">
                  <Text className="text-base text-gray-800 font-inter-medium">Reviews</Text>
                  {reviewCount > 0 && (
                    <View className="bg-gray-300 px-2 py-0.5 rounded-lg">
                      <Text className="text-xs text-gray-600 font-inter-regular">New</Text>
                    </View>
                  )}
                </View>
                <Text className="text-2xl font-inter-bold text-black">
                  {reviewCount}
                </Text>
              </View>
            </View>
          </View>
        </View>
            <View className="h-px bg-gray-300 mb-4" />

        {/* Ongoing Projects */}
        <View className="mb-6">
          <Text className="text-xl font-inter-semibold text-black mb-3">
            Ongoing Projects
          </Text>
          {ongoingProjects.length > 0 ? (
            ongoingProjects.map((project) => (
              <TouchableOpacity 
                key={project.id}
                className="bg-gray-200 p-4 rounded-xl relative mb-3"
              >
                <View className="flex-row items-start gap-2 mb-2">
                  <View className="w-2 h-2 rounded bg-green-400 mt-1.5" />
                  <Text className="text-sm text-black flex-1 font-inter-regular">
                    {project.title}
                  </Text>
                </View>
                <Text className="text-xs text-gray-600 ml-4 font-inter-regular">
                  {new Date(project.date_posted).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </Text>
                <View className="absolute right-4 bottom-4">
                  <CaretRight size={24} color="#666" />
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View className="border-2 border-dashed border-gray-300 p-6 rounded-xl items-center justify-center">
              <Text className="text-gray-400 text-sm font-inter-regular text-center">
                No ongoing projects
              </Text>
            </View>
          )}
        </View>

        {/* Completed Projects */}
        <View className="mb-6">
          <Text className="text-xl font-inter-semibold text-black mb-3">
            Completed Projects
          </Text>
          {completedProjects.length > 0 ? (
            <View className="flex-row gap-3">
              {completedProjects.map((project) => (
                <TouchableOpacity 
                  key={project.id}
                  className="flex-1 bg-gray-200 p-4 rounded-xl relative min-h-[120px]"
                >
                  <Text className="text-sm text-black mb-2 leading-relaxed font-inter-regular">
                    {project.title}
                  </Text>
                  <Text className="text-xs text-gray-600 font-inter-regular">
                    {new Date(project.date_posted).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                  <View className="absolute right-3 bottom-3">
                    <CaretRight size={24} color="#666" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="border-2 border-dashed border-gray-300 p-6 rounded-xl items-center justify-center">
              <Text className="text-gray-400 text-sm font-inter-regular text-center">
                No completed projects
              </Text>
            </View>
          )}
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          onPress={handleLogout}
          className="bg-red-50 border border-red-200 p-4 rounded-xl items-center mt-2"
        >
          <Text className="text-base text-red-600 font-inter-medium">
            Logout
          </Text>
        </TouchableOpacity>

        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
}
