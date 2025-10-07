import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const pages = [
  {
    title: 'Swipe To Find Gigs.',
    subtitle:
      'Swipe right to land projects from real clients. No more endless scrolling. Just one swipe to find your next dream gig.',
    image: require('@/assets/onboarding/freelancer1.png'),
  },
  {
    title: 'Get Paid Securely.',
    subtitle:
      'Clients deposit funds before the project begins, so you are guaranteed payment once your work is completed.',
    image: require('@/assets/onboarding/freelancer2.png'),
  },
  {
    title: 'Perform or Get Replaced.',
    subtitle:
      'Clients can replace underperformers - so only the best students keep hustling.',
    image: require('@/assets/onboarding/freelancer3.png'),
  },
];

export default function OnboardingScreen() {
  const [pageIndex, setPageIndex] = useState(0);
  const { completePager } = useOnboardingStore();

  const handlePageChange = (position: number) => {
    setPageIndex(position);

    // if swiped past the last page → go to profile screen
    if (position === pages.length) {
      completePager();
      router.replace('/(main)/swipescreen');
    }
  };

  const handleProceed = () => {
    completePager();
    router.replace('/(main)/swipescreen');
  };

  const handleSkip = () => {
    completePager();
    router.replace('/(main)/swipescreen');
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />
      
      <PagerView
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={(e: any) => handlePageChange(e.nativeEvent.position)}
      >
        {pages.map((p, i) => (
          <View 
            key={i} 
            style={{ width: SCREEN_WIDTH }}
            className="justify-center items-center px-6"
          >
            <Image 
              source={p.image} 
              style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH }} 
              resizeMode="contain" 
            />
            <Text className="text-white text-3xl font-palatino mb-4 text-center mt-8">
              {p.title}
            </Text>
            <Text className="text-gray-200 text-base font-inter-regular leading-6 text-center mb-16">
              {p.subtitle}
            </Text>
            {i === 2 && (
              <TouchableOpacity
                className="bg-white py-3 px-6 rounded-lg shadow-lg active:opacity-80"
                onPress={handleProceed}
              >
                <Text className="text-black text-base font-inter-semibold tracking-wide">
                  Proceed →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        {/* Invisible "last" page that triggers navigation */}
        <View key="end" style={{ width: SCREEN_WIDTH }} className="justify-center items-center" />
      </PagerView>

      {/* Dots */}
      <View className="absolute bottom-12 flex-row self-center">
        {pages.map((_, i) => (
          <View
            key={i}
            className={`mx-1.5 rounded-full ${
              pageIndex === i 
                ? 'w-3 h-3 bg-white' 
                : 'w-2 h-2 bg-gray-600'
            }`}
          />
        ))}
      </View>

      {/* Skip button */}
      {pageIndex < pages.length - 1 && (
        <TouchableOpacity
          className="absolute top-12 right-8 active:opacity-60"
          onPress={handleSkip}
        >
          <Text className="text-gray-400 text-base font-inter-regular">Skip</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
