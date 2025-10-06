import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowRight, Warning } from 'react-native-phosphor';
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

export default function SwipeScreen() {
  const { userRole, userId } = useOnboardingStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProfileComplete, setIsProfileComplete] = useState(true);

  useEffect(() => {
    if (userRole === 'freelancer' && userId) {
      checkProfile();
    } else {
      setLoading(false);
    }
  }, [userId, userRole]);

  const checkProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('authId', userId)
        .single();

      if (error) throw error;
      
      setProfile(data);
      
      
      const incomplete = !data.name || 
                        !data.bio || 
                        !data.skillset || 
                        data.name.trim() === '' || 
                        data.bio.trim() === '' || 
                        data.skillset.trim() === '';
      
      setIsProfileComplete(!incomplete);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setIsProfileComplete(false);
    } finally {
      setLoading(false);
    }
  };

  
  const mockProjects = [
    {
      id: 1,
      title: 'Mobile App Development',
      description: 'Build a React Native app for food delivery',
      company: 'TechCorp',
      price: '$500',
      duration: '2 weeks',
    },
    {
      id: 2,
      title: 'Website Redesign',
      description: 'Modernize company website with new UI/UX',
      company: 'DesignHub',
      price: '$800',
      duration: '3 weeks',
    },
    {
      id: 3,
      title: 'API Integration',
      description: 'Integrate third-party APIs into existing platform',
      company: 'DataFlow',
      price: '$600',
      duration: '1 week',
    },
  ];

  const currentProject = mockProjects[currentIndex];

  const handleSwipe = (direction: 'left' | 'right') => {
    
    if (!isProfileComplete) {
      return;
    }

    
    console.log(`Swiped ${direction} on project:`, currentProject.id);
    
    if (currentIndex < mockProjects.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0); 
    }
  };

  const navigateToProfile = () => {
    router.push('/(main)/profile');
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#ffffff" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1 px-4 pt-8">
        {/* Header */}
        <View className="mb-8">
          <Text className="text-white text-3xl font-palatino font-normal mb-2">
            {userRole === 'freelancer' ? 'Find Projects' : 'Find Freelancers'}
          </Text>
          <Text className="text-gray-400 text-base font-inter-regular">
            Swipe right to match, left to pass
          </Text>
        </View>

        {/* Warning Banner for Incomplete Profile */}
        {!isProfileComplete && userRole === 'freelancer' && (
          <Pressable 
            onPress={navigateToProfile}
            className="bg-amber-500/20 border border-amber-500 rounded-xl p-4 mb-6 flex-row items-center active:opacity-70"
          >
            <Warning size={24} color="#f59e0b" weight="fill" />
            <View className="flex-1 ml-3">
              <Text className="text-amber-400 font-inter-semibold text-base mb-1">
                Complete Your Profile
              </Text>
              <Text className="text-amber-300 font-inter-regular text-sm">
                Add your name, bio, and skills to start matching with projects
              </Text>
            </View>
            <ArrowRight size={20} color="#f59e0b" />
          </Pressable>
        )}

        {/* Card Stack */}
        <ScrollView 
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {currentProject ? (
            <View className="bg-zinc-900 rounded-2xl p-6 mb-6 border border-zinc-800 shadow-2xl">
              {/* Company Badge */}
              <View className="bg-brand-500/20 self-start px-4 py-2 rounded-full mb-4">
                <Text className="text-brand-400 font-inter-semibold text-sm">
                  {currentProject.company}
                </Text>
              </View>

              {/* Title */}
              <Text className="text-white text-2xl font-palatino font-normal mb-3">
                {currentProject.title}
              </Text>

              {/* Description */}
              <Text className="text-gray-300 text-base font-inter-regular leading-6 mb-6">
                {currentProject.description}
              </Text>

              {/* Details */}
              <View className="flex-row justify-between mb-6">
                <View>
                  <Text className="text-gray-500 text-sm font-inter-regular mb-1">
                    Duration
                  </Text>
                  <Text className="text-white text-lg font-inter-semibold">
                    {currentProject.duration}
                  </Text>
                </View>
                <View>
                  <Text className="text-gray-500 text-sm font-inter-regular mb-1">
                    Budget
                  </Text>
                  <Text className="text-green-400 text-lg font-inter-semibold">
                    {currentProject.price}
                  </Text>
                </View>
              </View>

              {/* Progress Indicator */}
              <View className="flex-row justify-center gap-2 mb-4">
                {mockProjects.map((_, index) => (
                  <View
                    key={index}
                    className={`h-1.5 rounded-full ${
                      index === currentIndex ? 'bg-brand-500 w-8' : 'bg-zinc-700 w-1.5'
                    }`}
                  />
                ))}
              </View>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-gray-500 text-xl font-palatino">
                No more projects
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View className="flex-row justify-center gap-8 pb-8">
          <Pressable
            onPress={() => handleSwipe('left')}
            disabled={!isProfileComplete}
            className={`w-16 h-16 rounded-full items-center justify-center ${
              isProfileComplete 
                ? 'bg-red-500/20 border-2 border-red-500 active:opacity-70' 
                : 'bg-gray-700/20 border-2 border-gray-700'
            }`}
          >
            <Text className={isProfileComplete ? 'text-red-500 text-3xl' : 'text-gray-600 text-3xl'}>✕</Text>
          </Pressable>
          
          <Pressable
            onPress={() => handleSwipe('right')}
            disabled={!isProfileComplete}
            className={`w-16 h-16 rounded-full items-center justify-center ${
              isProfileComplete 
                ? 'bg-green-500/20 border-2 border-green-500 active:opacity-70' 
                : 'bg-gray-700/20 border-2 border-gray-700'
            }`}
          >
            <Text className={isProfileComplete ? 'text-green-500 text-3xl' : 'text-gray-600 text-3xl'}>✓</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
