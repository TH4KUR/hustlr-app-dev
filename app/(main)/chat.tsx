import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ClientChatScreen from "./clientchat";
import FreelancerChatScreen from "./freelancerchat";

export default function UnifiedChatScreen() {
  const params = useLocalSearchParams<{
    userType: string;
  }>();

  const { userType } = params;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Small delay to ensure params are loaded
    setTimeout(() => setLoading(false), 100);
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#000" />
      </SafeAreaView>
    );
  }

  // Route to the appropriate chat screen based on user type
  if (userType === "client") {
    return <ClientChatScreen />;
  } else {
    return <FreelancerChatScreen />;
  }
}
