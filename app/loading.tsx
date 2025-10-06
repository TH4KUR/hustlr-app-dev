import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function LoadingBalls() {
  const [balls] = useState([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]);

  useEffect(() => {
    const animations = balls.map((ball, i) =>
      Animated.sequence([
        Animated.delay(i * 300),
        Animated.timing(ball, {
          toValue: 1.5,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.timing(ball, {
          toValue: 1,
          duration: 140,
          useNativeDriver: true,
        }),
      ])
    );

    const loop = Animated.loop(Animated.sequence([Animated.parallel(animations)]));
    loop.start();

    return () => loop.stop();
  }, [balls]);

  return (
    <View className="flex-row justify-center items-center mt-24">
      {balls.map((ball, idx) => (
        <Animated.View
          key={idx}
          className="w-3.5 h-3.5 rounded-full bg-white/90 mx-2"
          style={{ transform: [{ scale: ball }] }}
        />
      ))}
    </View>
  );
}

export default function LoadingScreen() {
  const { userRole } = useOnboardingStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/auth');
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-black justify-center items-center">
      <View className="flex-1 justify-center items-center px-6">
        <Text className="text-white text-3xl font-palatino font-normal text-center mb-8 leading-10">
          get ready to{'\n'}swipe to success
        </Text>
        <Text className="text-white text-lg font-palatino font-normal text-center mt-6 opacity-80">
          {userRole === 'freelancer' ? 'start earning money' : 'find the perfect hustler'}
        </Text>
        <LoadingBalls />
      </View>
    </SafeAreaView>
  );
}
