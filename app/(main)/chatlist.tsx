import { supabase } from "@/lib/supabase";
import { ChatRoom, fetchChatRooms } from "@/services/chat";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChatListScreen() {
  const router = useRouter();
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [userType, setUserType] = useState<"client" | "freelancer">("freelancer");

  const loadUserInfo = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        
        // Determine user type by checking which table has this user
        const { data: studentData } = await supabase
          .from("student_profiles")
          .select("id")
          .eq("authId", user.id)
          .single();

        const { data: clientData } = await supabase
          .from("clients")
          .select("id")
          .eq("email", user.email)
          .single();

        if (studentData) {
          setUserId(studentData.id);
          setUserType("freelancer");
          return { userId: studentData.id, userType: "freelancer" as const };
        } else if (clientData) {
          setUserId(clientData.id);
          setUserType("client");
          return { userId: clientData.id, userType: "client" as const };
        }
      }
      return null;
    } catch (error) {
      console.error("Error loading user info:", error);
      return null;
    }
  };

  const loadChatRooms = async () => {
    const userInfo = await loadUserInfo();
    if (!userInfo) {
      setLoading(false);
      return;
    }

    const rooms = await fetchChatRooms(userInfo.userId, userInfo.userType);
    // Sort by last message time, most recent first
    const sortedRooms = rooms.sort((a, b) => {
      const timeA = a.lastMessageTime?.getTime() || 0;
      const timeB = b.lastMessageTime?.getTime() || 0;
      return timeB - timeA;
    });
    setChatRooms(sortedRooms);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChatRooms();
    setRefreshing(false);
  };

  useEffect(() => {
    loadChatRooms();

    // Subscribe to new messages in all chatrooms
    const chatroomIds = chatRooms.map(room => room.chatroomId);
    
    if (chatroomIds.length === 0) return;

    const channel = supabase
      .channel('chatlist-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'Messages',
        },
        async (payload) => {
          const newMessage = payload.new;
          const chatroomId = newMessage.chatroom_id;
          
          // Update the chatroom with the new last message
          setChatRooms((prevRooms) => {
            const updatedRooms = prevRooms.map((room) => {
              if (room.chatroomId === chatroomId) {
                return {
                  ...room,
                  lastMessage: newMessage.text || '',
                  lastMessageTime: new Date(newMessage.created_at),
                };
              }
              return room;
            });
            
            // Sort by last message time, most recent first
            return updatedRooms.sort((a, b) => {
              const timeA = a.lastMessageTime?.getTime() || 0;
              const timeB = b.lastMessageTime?.getTime() || 0;
              return timeB - timeA;
            });
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatRooms.length]);

  const getStatusColor = (status: string | null) => {
    if (!status) return "bg-gray-100 text-gray-700";
    
    switch (status) {
      case "ongoing":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "offered":
        return "bg-blue-100 text-blue-700";
      case "complete":
        return "bg-gray-100 text-gray-700";
      case "terminated":
      case "unmatched":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatTime = (date?: Date) => {
    if (!date) return "";
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    } else if (days === 1) {
      return "Yesterday";
    } else if (days < 7) {
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  };

  const handleChatPress = (room: ChatRoom) => {
    router.push({
      pathname: "/(main)/chat",
      params: {
        matchId: room.matchId,
        chatroomId: room.chatroomId,
        currentStatus: room.status,
        name: room.otherUserName,
        avatarURL: room.otherUserAvatar,
        userId: userId,
        userType: userType,
      },
    });
  };

  const renderChatItem = ({ item }: { item: ChatRoom }) => (
    <TouchableOpacity
      onPress={() => handleChatPress(item)}
      className="flex-row items-center px-4 py-3 border-b border-gray-200 bg-white active:bg-gray-50"
    >
      <Image
        source={{
          uri: item.otherUserAvatar || "https://ui-avatars.com/api/?name=" + encodeURIComponent(item.otherUserName) + "&background=DDDDDD&color=555555&size=128",
        }}
        className="w-12 h-12 rounded-full mr-3"
      />
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>
            {item.otherUserName}
          </Text>
          {item.lastMessageTime && (
            <Text className="text-xs text-gray-500">
              {formatTime(item.lastMessageTime)}
            </Text>
          )}
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-gray-600 flex-1" numberOfLines={1}>
            {item.lastMessage || "No messages yet"}
          </Text>
          {item.status && (
            <View className={`ml-2 px-2 py-1 rounded-full ${getStatusColor(item.status)}`}>
              <Text className={`text-xs font-medium ${getStatusColor(item.status)}`}>
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#000" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 py-3 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900">Chats</Text>
      </View>
      
      {chatRooms.length === 0 ? (
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-gray-500 text-center text-base">
            No active chats yet. Start swiping to find matches!
          </Text>
        </View>
      ) : (
        <FlatList
          data={chatRooms}
          renderItem={renderChatItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </SafeAreaView>
  );
}
