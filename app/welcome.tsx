import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1 justify-end">
        {/* Centered Title Section */}
        <View className="absolute top-[30%] w-full items-center px-6">
          <Text className="text-white text-3xl font-inter font-normal text-center mb-2">
            welcome to
          </Text>
          <Text className="text-white text-5xl font-palatino font-bold text-center">
            hustlr
          </Text>
        </View>

        {/* Subtitle at Bottom */}
        <View className="flex-1 justify-end items-center mb-48">
          <Text className="text-white text-2xl font-palatino font-normal text-center">
            real opportunities{'\n'}for real hustlers
          </Text>
        </View>

        {/* Get Started Button */}
        <Pressable
          onPress={() => router.push('/auth')}
          className="bg-white border border-white active:opacity-80 rounded-t-xl rounded-b-lg py-8 items-center w-full"
        >
          <Text className="text-black text-xl font-inter font-normal tracking-wider">
            let&apos;s get started <Text className="text-xl ml-2">→</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
