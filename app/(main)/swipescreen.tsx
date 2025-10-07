import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Pressable, ScrollView, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Check, CheckCircle, Circle, MapPin, Star, Warning, X } from 'react-native-phosphor';
import Animated, {
  Extrapolate,
  FadeIn,
  FadeOut,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

interface StudentProfile {
  id: string;
  user_id: string | null;
  category: string | null;
  jobtitle: string | null;
  description: string | null;
  skills: string[] | null;
  projects: any[] | null;
  experience: any[] | null;
  github: string | null;
  linkedin: string | null;
  awards: string[] | null;
  resumeurl: string | null;
  profileimage: string | null;
  rating: number | null;
  projectscompleted: number | null;
  isdoingproject: boolean | null;
  created_at: string | null;
  name: string | null;
  vettingId: string | null;
  authId: string | null;
}

interface Client {
  id: string;
  name: string | null;
  email: string | null;
  company_name: string | null;
  company_website: string | null;
  verified: boolean | null;
  profileimage: string | null;
  industry: string | null;
  location: string | null;
  rating: number | null;
  whyworkforus: string | null;
  reviewscount: number | null;
  created_at: string | null;
}

interface Project {
  id: string;
  clientid: string | null;
  title: string;
  description: string | null;
  topics: string[] | null;
  price: number | null;
  duration: string | null;
  perks: string[] | null;
  deliverables: string[] | null;
  applicants: number | null;
  status: string | null;
  date_posted: string | null;
  created_at: string | null;
  required_hires: number;
  category: string | null;
  clients: Client | null;
}

interface ProjectCard {
  id: string;
  title: string;
  description: string;
  price: number;
  duration: string;
  topics: string[];
  applicants: number;
  date_posted: string;
  category: string | null;
  client: {
    name: string;
    category: string;
    location: string;
    rating: number;
    reviewCount: number;
    whywork: string[];
  };
  details: {
    perks: string[];
    deliverables: string[];
  };
}

// Animated Card Component
function SwipeCard({ 
  card, 
  onSwipe,
  isActive,
  isProfileComplete,
  showSplash,
  splashType,
}: { 
  card: ProjectCard; 
  onSwipe: (direction: 'left' | 'right') => void;
  isActive: boolean;
  isProfileComplete: boolean;
  showSplash: boolean;
  splashType: 'like' | 'dislike' | 'match' | null;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [activeTab, setActiveTab] = useState<'details' | 'client'>('details');

  // Reset position when card becomes inactive
  useEffect(() => {
    if (!isActive) {
      translateX.value = 0;
      translateY.value = 0;
    }
  }, [isActive, translateX, translateY]);

  const panGesture = Gesture.Pan()
    .enabled(isActive)
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onChange((event) => {
      translateX.value = event.translationX;
      translateY.value = 0;
    })
    .onEnd(() => {
      if (Math.abs(translateX.value) > SWIPE_THRESHOLD) {
        const direction = translateX.value > 0 ? 'right' : 'left';
        const targetX = direction === 'right' ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5;
        
        console.log(`[SwipeCard] Swiped ${direction} - starting animation to ${targetX}`);
        
        translateX.value = withTiming(
          targetX,
          { duration: 300 },
          (finished) => {
            if (finished) {
              console.log(`[SwipeCard] Animation finished for ${direction} swipe`);
              runOnJS(onSwipe)(direction);
              translateX.value = 0;
              translateY.value = 0;
            }
          }
        );
      } else {
        console.log(`[SwipeCard] Swipe cancelled - returning to center`);
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
      Extrapolate.CLAMP
    );

    const opacity = interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [1, 0.8],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
      opacity,
      zIndex: isActive ? 10 : 1,
    };
  });

  const animatedLeftOverlay = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  const animatedRightOverlay = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolate.CLAMP
    );
    return { opacity };
  });

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return `${months}mo ago`;
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          animatedCardStyle,
          {
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
          },
        ]}
        className="bg-white rounded-3xl shadow-2xl"
      >
        {!showSplash && (
          <>
            <Animated.View 
              style={animatedRightOverlay}
              className="absolute top-10 right-10 bg-green-800 px-6 py-3 rounded-2xl z-20 rotate-12"
            >
              <Check size={32} color="#fff" weight="bold" />
            </Animated.View>
            <Animated.View 
              style={animatedLeftOverlay}
              className="absolute top-10 left-10 bg-gray-800 px-6 py-3 rounded-2xl z-20 -rotate-12"
            >
              <X size={32} color="#fff" weight="bold" />
            </Animated.View>
          </>
        )}

        <ScrollView scrollEnabled={isProfileComplete} className="flex-1" showsVerticalScrollIndicator={false} style={{ opacity: showSplash ? 0 : 1 }}>
          <View className="flex-row justify-between items-center px-6 pt-6 pb-4">
            <Text className="text-base font-inter-medium text-gray-600">
              {card.applicants} Applicants
            </Text>
            <Text className="text-base font-inter-medium text-gray-600">
              Posted {timeAgo(card.date_posted)}
            </Text>
          </View>

          <View className="bg-gray-100 mx-4 rounded-2xl p-6 mb-4">
            <Text className="text-3xl font-palatino text-center mb-6">
              {card.title}
            </Text>

            <View className="flex-row justify-center gap-10 mb-6">
              <View className="items-center">
                <Text className="text-4xl font-palatino-bold text-black">₹{card.price}</Text>
                <Text className="text-base font-inter-regular text-gray-600">fixed price</Text>
              </View>
              <View className="items-center">
                <Text className="text-4xl font-palatino-bold text-black">{card.duration}</Text>
                <Text className="text-base font-inter-regular text-gray-600">duration</Text>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-3 py-2">
                {card.topics.map((topic, idx) => (
                  <View key={idx} className="bg-accentBlue px-3 py-2 rounded-2xl">
                    <Text className="text-black font-inter text-sm">{topic}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          <View className="relative flex-row bg-gray-100 mx-6 my-4 rounded-full">
            <Animated.View
              className={`absolute h-full bg-black rounded-full w-1/2 ${activeTab === 'details' ? 'left-0' : 'left-1/2'}`}
            />
            <Pressable
              onPress={() => setActiveTab('details')}
              className="w-1/2 py-3 rounded-full z-10"
            >
              <Text className={`text-center font-inter-semibold ${activeTab === 'details' ? 'text-white' : 'text-black'}`}>
                Details
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab('client')}
              className="w-1/2 py-3 rounded-full z-10"
            >
              <Text className={`text-center font-inter-semibold ${activeTab === 'client' ? 'text-white' : 'text-black'}`}>
                Client
              </Text>
            </Pressable>
          </View>

          <View className="px-6 pb-6">
            {activeTab === 'details' ? (
              <View className="gap-6 mt-6">
                <View className="gap-2">
                  <Text className="text-2xl font-palatino-bold text-black">Description</Text>
                  <Text className="text-base font-inter-regular text-gray-700 leading-relaxed">
                    {card.description}
                  </Text>
                </View>

                <View className="gap-2">
                  <Text className="text-2xl font-palatino-bold text-black">Perks</Text>
                  {card.details.perks.map((perk, idx) => (
                    <View key={idx} className="flex-row items-center gap-2 ml-2">
                      <Circle size={8} color="#000" weight="fill" />
                      <Text className="text-base font-inter-regular text-gray-700 flex-1">{perk}</Text>
                    </View>
                  ))}
                </View>

                <View className="gap-2">
                  <Text className="text-2xl font-palatino-bold text-black">Deliverables</Text>
                  {card.details.deliverables.map((item, idx) => (
                    <View key={idx} className="flex-row items-center gap-2 ml-2">
                                            <Circle size={8} color="#000" weight="fill" />

                      <Text className="text-base font-inter-regular text-gray-700 flex-1">{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <View className="gap-6 mt-6">
                <View className="flex-row justify-between items-start">
                  <View className="flex-1 gap-3">
                    <Text className="text-3xl font-palatino-bold text-black">{card.client.name}</Text>
                    <View className="bg-gray-100 self-start px-4 py-2 rounded-lg">
                      <Text className="font-inter-semibold">{card.client.category}</Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <MapPin size={20} color="#666" weight="fill" />
                      <Text className="text-base font-inter-regular text-gray-600">{card.client.location}</Text>
                    </View>
                  </View>
                  
                  <View className="items-center gap-2">
                    <View className="bg-black rounded-full w-14 h-14 items-center justify-center">
                      <Text className="text-white font-palatino-bold text-lg">{card.client.rating}</Text>
                      <Star size={14} color="#fff" weight="fill" />
                    </View>
                    <Text className="text-sm font-inter-regular text-gray-600">
                      {card.client.reviewCount} reviews
                    </Text>
                  </View>
                </View>

                <View className="gap-2">
                  <Text className="text-2xl font-palatino-bold text-black">Why work with us?</Text>
                  {card.client.whywork.map((reason, idx) => (
                    <View key={idx} className="flex-row items-start gap-2 ml-2">
                      <CheckCircle size={20} color="#10b981" weight="fill" />
                      <Text className="text-base font-inter-regular text-gray-700 flex-1">{reason}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Splash Screen Overlay - Child of Card */}
        {showSplash && splashType && (
          <Animated.View 
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            className={`absolute inset-0 items-center justify-center bg-white`}
            style={{ 
              zIndex: 100,
            }}
            pointerEvents="none"
          >
            <View className="items-center">
              {splashType === 'dislike' && (
                <Animated.View
                  entering={ZoomIn.duration(300).springify()}
                  className="bg-gray-600 rounded-full p-8 shadow-2xl"
                >
                  <X size={80} color="#fff" weight="thin" />
                </Animated.View>
              )}
              {splashType === 'like' && (
                <Animated.View
                  entering={ZoomIn.duration(300).springify()}
                  className="bg-rose-900 rounded-full p-8 shadow-2xl shadow-rose-950/40"
                >
                  <Check size={80} color="#fff" weight="thin" />
                </Animated.View>
              )}
              {splashType === 'match' && (
                <Animated.View
                  entering={ZoomIn.duration(300).springify()}
                  className="bg-blue-50 rounded-full p-8 shadow-2xl items-center"
                >
                  <Star size={80} color="#fff" weight="fill" />
                  <Text className="text-blue-800 font-palatino-bold text-2xl mt-4">It&apos;s a Match!</Text>
                </Animated.View>
              )}
              <Animated.View
                entering={FadeIn.delay(200)}
                className="mt-6"
              >
                <Text className={`font-inter-medium text-3xl text-center ${
                  splashType === 'dislike' ? 'text-gray-800' : 
                  splashType === 'like' ? 'text-rose-800' : 
                  'text-blue-600'
                }`}>
                  {splashType === 'dislike' && 'Passed'}
                  {splashType === 'like' && 'Applied!'}
                  {splashType === 'match' && 'Match!'}
                </Text>
              </Animated.View>
            </View>
          </Animated.View>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

export default function SwipeScreen() {
  const { userRole, userId } = useOnboardingStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isProfileComplete, setIsProfileComplete] = useState(true);
  const [projects, setProjects] = useState<ProjectCard[]>([]);
  const [showSplash, setShowSplash] = useState(false);
  const [splashType, setSplashType] = useState<'like' | 'dislike' | 'match' | null>(null);

  const checkProfile = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('authId', userId)
        .single<StudentProfile>();

      if (error) throw error;
      
      const incomplete = !data ||
                        !data.name || 
                        !data.description || 
                        !data.skills || 
                        data.name.trim() === '' || 
                        data.description.trim() === '' || 
                        data.skills.length === 0;
      
      setIsProfileComplete(!incomplete);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setIsProfileComplete(false);
    }
  }, [userId]);

  // Check if profile is complete every time the tab is focused
  useFocusEffect(
    useCallback(() => {
      if (userRole === 'freelancer' && userId) {
        checkProfile();
      }
    }, [userRole, userId, checkProfile])
  );

  useEffect(() => {
    if (userRole === 'freelancer' && userId) {
      checkProfile();
      fetchProjects();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, userRole]);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          clients (*)
        `)
        .eq('status', 'open')
        .order('date_posted', { ascending: false });

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      if (!data || data.length === 0) {
        setProjects([]);
        return;
      }

      // Transform the data to match ProjectCard interface
      const transformedProjects: ProjectCard[] = data.map((project: Project) => {
        
        let whywork: string[] = [];
        if (project.clients?.whyworkforus) {
          try {
            
            whywork = JSON.parse(project.clients.whyworkforus);
          } catch {
            
            whywork = project.clients.whyworkforus.includes(',')
              ? project.clients.whyworkforus.split(',').map(s => s.trim())
              : [project.clients.whyworkforus];
          }
        }

        return {
          id: project.id,
          title: project.title,
          description: project.description || '',
          price: project.price ? Number(project.price) : 0,
          duration: project.duration || 'Not specified',
          topics: project.topics || [],
          applicants: project.applicants || 0,
          date_posted: project.date_posted || project.created_at || new Date().toISOString(),
          category: project.category,
          client: {
            name: project.clients?.company_name || project.clients?.name || 'Anonymous Client',
            category: project.clients?.industry || 'Company',
            location: project.clients?.location || 'Not specified',
            rating: project.clients?.rating ? Number(project.clients.rating) : 0,
            reviewCount: project.clients?.reviewscount || 0,
            whywork: whywork,
          },
          details: {
            perks: project.perks || [],
            deliverables: project.deliverables || [],
          },
        };
      });

      setProjects(transformedProjects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (!isProfileComplete) return;

    console.log(`Swiped ${direction} on project:`, projects[currentIndex]?.id);
    
    const type = direction === 'right' ? 'like' : 'dislike';
    // TODO: implement match logic
    
    setSplashType(type);
    setShowSplash(true);
    
    // Hide splash and move to next card after animation
    setTimeout(() => {
      setShowSplash(false);
      setSplashType(null);
      
      if (currentIndex < projects.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setCurrentIndex(0);
      }
    }, 1500);
  };

  const navigateToProfile = () => {
    router.push('/(main)/profile');
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#000" />
        <Text className="mt-4 text-lg font-inter-medium text-gray-600">Loading projects...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <View className="flex-1">
        <View className="px-4 pt-6 pb-4">
          <Text className="text-3xl font-palatino text-black mb-2">
            {userRole === 'freelancer' ? 'Find Projects' : 'Find Freelancers'}
          </Text>
          <Text className="text-base font-inter-regular text-gray-600">
            Swipe right to match, left to pass
          </Text>
        </View>

        <View className="flex-1 items-center justify-center px-4">
          {projects.length === 0 ? (
            <View className="items-center px-8">
              <Text className="text-xl font-inter-semibold text-gray-600 text-center mb-2">
                No projects available
              </Text>
              <Text className="text-base font-inter-regular text-gray-500 text-center">
                Check back later for new opportunities
              </Text>
            </View>
          ) : (
            <>
              {projects.map((project, index) => {
                if (index < currentIndex - 1 || index > currentIndex + 2) return null;
                return (
                  <SwipeCard
                    isProfileComplete={isProfileComplete}
                    key={project.id}
                    card={project}
                    onSwipe={handleSwipe}
                    isActive={index === currentIndex && isProfileComplete}
                    showSplash={showSplash && index === currentIndex}
                    splashType={splashType}
                  />
                );
              })}
            </>
          )}
        </View>

        {!isProfileComplete && userRole === 'freelancer' && (
          <View 
            className="absolute inset-0 bg-black/60 items-center justify-center px-6" 
            style={{ zIndex: 9999 }}
            pointerEvents="auto"
          >
            <View className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
              <View className="items-center mb-4">
                <View className="bg-amber-100 rounded-full p-4 mb-4">
                  <Warning size={48} color="#f59e0b" weight="fill" />
                </View>
                <Text className="text-2xl font-palatino-bold text-black text-center mb-2">
                  Complete Your Profile
                </Text>
                <Text className="text-base font-inter-regular text-gray-600 text-center">
                  You need to complete your profile before you can start swiping on projects. Please add your name, bio, and skillset.
                </Text>
              </View>
              
              <Pressable
                onPress={navigateToProfile}
                className="bg-black rounded-full py-4 active:opacity-70"
              >
                <Text className="text-white font-inter-semibold text-center text-base">
                  Complete Profile
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}