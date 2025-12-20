import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface ChatHeaderProps {
  userType: "client" | "freelancer";
  name: string;
  avatarUrl?: string;
  status:
    | "matched"
    | "offered"
    | "pending"
    | "ongoing"
    | "complete"
    | "terminated"
    | "unmatched"
    | "locked";
  onChoose?: () => void;
  onHamburgerPress: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  userType,
  name,
  avatarUrl,
  status,
  onChoose,
  onHamburgerPress,
}) => {
  return (
    <View className="border-b border-gray-200 shadow-sm bg-white">
      {/* Header row */}
      <View className="h-16 justify-center relative">
        {/* Left side */}
        <View className="absolute left-4 top-1/2 -translate-y-1/2">
          {userType === "client" ? (
            status === "matched" ? (
              <TouchableOpacity
                onPress={onChoose}
                className="px-3 py-1 bg-gray-800 rounded-full"
              >
                <Text className="text-white text-sm font-medium">
                  Choose Student
                </Text>
              </TouchableOpacity>
            ) : status ? (
              <View className={"px-3 py-1 rounded-full bg-green-100"}>
                <Text className={"text-sm font-medium text-green-700"}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </View>
            ) : null
          ) : status ? (
            <View className={"px-3 py-1 rounded-full bg-green-100"}>
              <Text className={"text-sm font-medium capitalize text-green-700"}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Center avatar */}
        <View className="items-center justify-center">
          <Image
            source={{
              uri:
                avatarUrl ||
                "https://ui-avatars.com/api/?name=User&background=DDDDDD&color=555555&size=128",
            }}
            className="w-10 h-10 rounded-full absolute left-1/2 transform -translate-x-5"
          />
        </View>

        {/* Right side - Hamburger */}
        <TouchableOpacity
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2"
          onPress={onHamburgerPress}
        >
          <Text className="text-2xl">☰</Text>
        </TouchableOpacity>
      </View>

      {/* Name */}
      <View className="justify-center items-center py-2">
        <Text className="text-lg font-semibold">{name}</Text>
      </View>
    </View>
  );
};

export default ChatHeader;
