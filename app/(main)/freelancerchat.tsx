import { ActionModal, ChatHamburgerMenu, ChatHeader } from "@/components/chat";
import { supabase } from "@/lib/supabase";
import {
  attachmentListener,
  fetchAttachmentsForMessages,
  fetchMatchStatus,
  fetchMessages,
  getMessages,
  initChatTable,
  insertAttachment,
  insertMessage,
  messageListener,
  removeChannel,
  saveMessages,
  statusListener,
  storeFeedback,
  updateStatus,
  uploadFile,
} from "@/services/chat";
import { Ionicons } from "@expo/vector-icons";
import { useNetInfo } from "@react-native-community/netinfo";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  Linking,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import {
  Actions,
  Bubble,
  Composer,
  GiftedChat,
  IMessage,
  InputToolbar,
  Send,
  SystemMessage,
} from "react-native-gifted-chat";
import ImageModal from 'react-native-image-modal';
import { SafeAreaView } from "react-native-safe-area-context";

export default function FreelancerChatScreen() {
  const params = useLocalSearchParams<{
    matchId: string;
    chatroomId: string;
    currentStatus: string;
    name: string;
    avatarURL: string;
    userId: string;
    userType: string;
  }>();
  
  const {
    matchId,
    chatroomId,
    currentStatus,
    name,
    avatarURL,
    userId,
    userType = "freelancer",
  } = params;

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAttachmentOptions, setShowAttachmentOptions] = useState(false);
  const [showUnmatchModal, setShowUnmatchModal] = useState(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [status, setStatus] = useState<
    | "matched"
    | "offered"
    | "pending"
    | "ongoing"
    | "complete"
    | "terminated"
    | "unmatched"
    | "locked"
  >(currentStatus as any);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<{
    uri: string;
    type: "image" | "file";
    fileName?: string;
    localType?: string;
  } | null>(null);

  const offline = !useNetInfo().isConnected;

  const loadInitialStatus = async () => {
    const initialStatus = await fetchMatchStatus(matchId, userType);
    if (initialStatus) {
      setStatus(initialStatus.status);
      setFeedbackGiven(initialStatus.feedbackGiven);
    }
  };

  const getSignedUrl = async (path: string) => {
    const { data, error } = await supabase
      .storage
      .from("chat-attachments")
      .createSignedUrl(path, 60 * 60); // 1 hour expiry
    if (error) {
      console.error("Signed URL error:", error);
      return null;
    }
    return data.signedUrl;
  };

  // --- Helper to merge attachments into messages with signed URLs ---
  const mergeAttachments = async (msgs: IMessage[]) => {
    const msgIds = msgs
      .map((m) => m._id)
      .filter((id) => typeof id === "string" || typeof id === "number");
    const attachmentsMap = await fetchAttachmentsForMessages(msgIds);

    // For each attachment, replace url with signedUrl
    for (const msgId in attachmentsMap) {
      for (const att of attachmentsMap[msgId]) {
        if (att.url && !att.url.startsWith("http")) {
          // If url is a storage path, get signed url
          const signedUrl = await getSignedUrl(att.url);
          if (signedUrl) att.signedUrl = signedUrl;
        } else {
          att.signedUrl = att.url;
        }
      }
    }

    return msgs.map((msg) => ({
      ...msg,
      attachments: (attachmentsMap[msg._id] || []).map(att => ({
        ...att,
        url: att.signedUrl || att.url,
      })),
    }));
  };

  // --- Load messages from local DB if offline ---
  const loadMessages = async () => {
    const localMsgs = await getMessages(chatroomId, userId);
    if (localMsgs.length > 0) {
      setMessages(localMsgs);
      if(!offline)
        await loadLatestMessages(localMsgs);
    }
    else {
      const loadedMessages = await loadInitialMessages();
      await saveMessages(chatroomId, userId, loadedMessages);
    }
  };

  const loadInitialMessages = async () => {
    const data: { messages: IMessage[]; hasMore: boolean } =
      await fetchMessages({ chatroomId, userId, avatarURL });
    const messagesWithAttachments = await mergeAttachments(data.messages);
    setMessages(messagesWithAttachments);
    setHasMore(data.hasMore);
    return messagesWithAttachments;
  };

  const loadEarlierMessages = async () => {
    if (messages.length === 0 || offline) return;
    setLoadingEarlier(true);
    const oldest: IMessage = messages[messages.length - 1];
    const earlier: { messages: IMessage[]; hasMore: boolean } =
      await fetchMessages({
        chatroomId,
        userId,
        avatarURL,
        before: typeof oldest.createdAt == "number" ? oldest.createdAt.toString() : oldest.createdAt.toISOString(),
      });
    const earlierWithAttachments = await mergeAttachments(earlier.messages);
    setMessages((prev) => [...prev, ...earlierWithAttachments]);
    await saveMessages(chatroomId, userId, earlierWithAttachments);
    setHasMore(earlier.hasMore);
    setLoadingEarlier(false);
  };

  const loadLatestMessages = async (prevMessages: any[]) => {
    const fetchedMessages = await fetchMessages({
      chatroomId,
      userId,
      avatarURL,
      after: prevMessages[0].createdAt?.toISOString(),
    })
    fetchedMessages.messages.pop();
    const newMessagesWithAttachments = await mergeAttachments(fetchedMessages.messages);
    if (newMessagesWithAttachments.length > 0) {
      setMessages((prev) => GiftedChat.append(prev, newMessagesWithAttachments));
      await saveMessages(chatroomId, userId, newMessagesWithAttachments);
    }
  }

  useEffect(() => {
    const asyncWrapper = async () => {
      await initChatTable();
      if(!offline)
        await loadInitialStatus();
      await loadMessages();
    }
    asyncWrapper();
    const statusChannel = statusListener(matchId, (newStatus: any) =>
      setStatus(newStatus)
    );
    const messageChannel = messageListener(
      chatroomId,
      userId,
      avatarURL,
      async (message) => {
        const [msgWithAttachments] = await mergeAttachments([message]);
        setMessages((prev) => GiftedChat.append(prev, [msgWithAttachments]));
        // Save new message to local DB
        await saveMessages(chatroomId, userId, [msgWithAttachments]);
      }
    );
     // --- Attachments real-time listener ---
    const attChannel = attachmentListener(chatroomId, async (attachment) => {
       let signedUrl = attachment.url;
      if (attachment.url && !attachment.url.startsWith("http")) {
        const url = await getSignedUrl(attachment.url);
        if (url) signedUrl = url;
      }
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === attachment.message_id
            ? {
                ...msg,
                attachments: [
                  ...(msg.attachments || []).some(a => a.url === signedUrl)
                    ? msg.attachments
                    : [...(msg.attachments || []), { ...attachment, url: signedUrl }],
                ],
              }
            : msg
        )
      );
    });

    setLoading(false);
    return () => {
      removeChannel(statusChannel);
      removeChannel(messageChannel);
      removeChannel(attChannel);
    };
  }, [matchId]);

  // --- onSend to support attachment preview flow ---
  const onSend = useCallback((newMessages: IMessage[] = []) => {
    if (pendingAttachment) {
      // Only handle the first message (GiftedChat always sends an array, usually of length 1)
      const msg = newMessages[0];
      sendAttachmentMessage(
        pendingAttachment.uri,
        pendingAttachment.type,
        pendingAttachment.fileName,
        msg.text
      );
      setPendingAttachment(null);
      // Don't call insertMessage here, handled in sendAttachmentMessage
    } else {
      newMessages.forEach(async (message) => {
        const inserted = await insertMessage(message, chatroomId);
        if (!inserted) return;
        message._id = inserted.id;
        message.createdAt = inserted.created_at;
        if (message.attachments && message.attachments.length > 0) {
          for (const att of message.attachments) {
            await insertAttachment({
              url: att.url,
              name: att.name,
              size: att.size,
              type: att.type,
              message_id: inserted.id,
              metadata: att.metadata || {},
            });
          }
        }
        setMessages((prev) => GiftedChat.append(prev, [message]));
        // Save sent message to local DB
        await saveMessages(chatroomId, userId, [message]);
      });
    }
  // eslint-disable-next-line
  }, [pendingAttachment]);

  const sendAttachmentMessage = async (
    uri: string,
    type: "image" | "file",
    fileName?: string,
    text?: string
  ) => {
    setIsUploading(true);
    try {
      const tempMessage = {
        text: text || "",
        createdAt: new Date(),
        user: {
          _id: userId,
          name: "Freelancer",
        },
        attachments: [],
      };
      const inserted = await insertMessage(tempMessage, chatroomId);
      if (!inserted) throw new Error("Failed to insert message");
      const storagePath = `${chatroomId}/${inserted.id}/${fileName || "attachment"}`;
      const uploadResult = await uploadFile(
        uri,
        fileName || "attachment",
        storagePath,
        "chat-attachments"
      );
      if (!uploadResult.success) {
        Alert.alert("Upload Error", uploadResult.error || "Failed to upload file");
        return;
      }
      const attachment = {
        url: uploadResult.url || "", // Already checked url exists
        name: fileName,
        size: uploadResult.size,
        type,
        message_id: inserted.id,
        metadata: {},
      };
      await insertAttachment(attachment);
      const msgWithAttachment = {
        ...tempMessage,
        _id: inserted.id,
        createdAt: new Date(inserted.created_at),
        attachments: [attachment],
      };
      setMessages((prev) => GiftedChat.append(prev, [msgWithAttachment]));
      // Save sent attachment message to local DB
      await saveMessages(chatroomId, userId, [msgWithAttachment]);
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Failed to upload file. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAttachmentSelection = (
    uri: string,
    type: "image" | "file",
    fileName?: string,
    localType?: string
  ) => {
    setPendingAttachment({ uri, type, fileName, localType });
  };

  const sendSystemMessage = async (text: string) => {
    const systemMessage = {
      text,
      system: true,
    };
    await insertMessage(systemMessage, chatroomId);
  };

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setMenuOpen(false);
        setShowAttachmentOptions(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleOptionSelect = (option: string) => {
    setMenuOpen(false);
    switch (option) {
      case "viewDetails":
        console.log("View project details"); // Navigate to project details screen
        break;

      case "unmatch":
        setShowUnmatchModal(true);
        break;

      case "quit":
        setShowQuitModal(true);
        break;

      default:
        console.warn("Unknown option:", option);
    }
  };

  const handleUnmatch = () => {
    setShowUnmatchModal(false);
    setStatus("unmatched");
    updateStatus(matchId, "unmatched");
  };

  const handleQuit = (data?: { text?: string }) => {
    setShowQuitModal(false);
    console.log("Quit Reason:", data?.text);
    // Handle quit logic or API call here
  };

  const handleFeedback = (data?: { text?: string; rating?: number }) => {
    setShowFeedbackModal(false);
    storeFeedback(matchId, userType, data?.text || "", data?.rating || 0);
    // update profile
    setFeedbackGiven(true);
  };

  const handleAccept = () => {
    setShowAcceptModal(false);
    sendSystemMessage("The freelancer has accepted the offer.");
    setStatus("pending");
    updateStatus(matchId, "pending");
    // optionally system message
  };

  const handleReject = () => {
    setShowRejectModal(false);
    sendSystemMessage("The freelancer has rejected the offer.");
    setStatus("unmatched");
    updateStatus(matchId, "unmatched");
    // optionally system message
  };

  const launchCameraFunction = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Camera permission is required to take photos."
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        handleAttachmentSelection(asset.uri, "image", asset.fileName || "", asset.type);
      }
    } catch (error) {
      console.error("Camera error:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const launchGalleryFunction = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Gallery permission is required to select photos."
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        handleAttachmentSelection(asset.uri, "image", asset.fileName || "", asset.type);
      }
    } catch (error) {
      console.error("Gallery error:", error);
      Alert.alert("Error", "Failed to select photo. Please try again.");
    }
  };

  const launchFilePicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        handleAttachmentSelection(file.uri, "file", file.name, file.mimeType);
      }
    } catch (error) {
      console.error("File picker error:", error);
      Alert.alert("Error", "Failed to select file. Please try again.");
    }
  };

  const renderInputToolbar = (props: any) => {
    if (offline) {
      return null;
    }

    if (isUploading) {
      return (
        <View className="px-3 py-3 border-t border-gray-200 bg-white flex-row items-center justify-center">
          <ActivityIndicator size="small" color="#000" />
          <Text className="ml-2 text-gray-600">Uploading...</Text>
        </View>
      );
    }
    
    if (status === "offered") {
      return (
        <View className="px-3 py-2 border-t border-gray-200 bg-white flex-row gap-2">
          <TouchableOpacity
            onPress={() => setShowAcceptModal(true)}
            className="flex-1 bg-black p-3 rounded-md items-center"
          >
            <Text className="text-white font-semibold">Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowRejectModal(true)}
            className="flex-1 bg-gray-300 p-3 rounded-md items-center"
          >
            <Text className="text-black font-semibold">Reject</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (status === "complete") {
      if (!feedbackGiven) {
        return (
          <View className="px-3 py-2 border-t border-gray-200 bg-white">
            <TouchableOpacity
              onPress={() => setShowFeedbackModal(true)}
              className="bg-black p-3 rounded-md items-center"
            >
              <Text className="text-white font-semibold">Give Feedback</Text>
            </TouchableOpacity>
          </View>
        );
      } else {
        return (
          <View className="px-3 py-3 border-t border-gray-200 bg-white">
            <Text className="text-center text-gray-400 text-sm">
              Project marked as complete
            </Text>
          </View>
        );
      }
    }

    if (status === "terminated") {
      return (
        <View className="px-3 py-3 border-t border-gray-200 bg-white">
          <Text className="text-center text-red-600 text-sm">
            Project has been terminated
          </Text>
        </View>
      );
    }

    if (status === "unmatched") {
      return (
        <View className="px-3 py-3 border-t border-gray-200 bg-white">
          <Text className="text-center text-gray-400 text-sm">
            This match is no longer available
          </Text>
        </View>
      );
    }

    if (status === "locked") {
      return (
        <View className="px-3 py-3 border-t border-gray-200 bg-white">
          <Text className="text-center text-gray-400 text-sm">
            The hiring process is complete. The chat will be unlocked if a
            replacement is needed.
          </Text>
        </View>
      );
    }
    

    return (
      <View>
        {pendingAttachment && (
          <View style={{ flexDirection: "row", alignItems: "center", padding: 8, backgroundColor: "#f8f8f8", borderTopWidth: 1, borderColor: "#eee" }}>
            {pendingAttachment.type === "image" ? (
              <Image
                source={{ uri: pendingAttachment.uri }}
                style={{ width: 60, height: 40, borderRadius: 6, marginRight: 10 }}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="document-attach" size={28} color="#555" style={{ marginRight: 10 }} />
            )}
            <Text style={{ flex: 1 }}>{pendingAttachment.fileName || "Attachment"}</Text>
            <TouchableOpacity onPress={() => setPendingAttachment(null)}>
              <Ionicons name="close-circle" size={22} color="#888" />
            </TouchableOpacity>
          </View>
        )}
        <InputToolbar
          {...props}
          containerStyle={{
            backgroundColor: "#fff",
            borderTopWidth: 0,
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        />
      </View>
    );
  };

  const renderComposer = (props: any) => (
    <Composer
      {...props}
      textInputStyle={{
        color: "#000",
        fontSize: 16,
        paddingTop: 8,
        paddingBottom: 8,
        paddingHorizontal: 12,
        backgroundColor: "#f1f1f1",
        borderRadius: 25,
      }}
    />
  );

  const renderSend = (props: any) => (
    <Send {...props}>
      <View className="h-full justify-center items-center px-3">
        <Ionicons name="send" size={24} color="#000000" />
      </View>
    </Send>
  );

  const renderActions = (props: any) => {
    return (
      <View>
        <Actions
          {...props}
          containerStyle={{
            justifyContent: "center",
            alignItems: "center",
            marginRight: 8,
          }}
          icon={() => (
            <Ionicons
              name="add-circle-outline"
              size={24}
              color={isUploading ? "#ccc" : "#999"}
            />
          )}
          onPressActionButton={() => {
            if (!isUploading) {
              setShowAttachmentOptions((prev) => !prev);
            }
          }}
          disabled={isUploading}
        />

        {showAttachmentOptions && !isUploading && (
          <View className="absolute bottom-12 left-0 w-48 bg-white rounded-lg z-50 shadow-lg">
            {[
              { label: "Upload Photo", action: launchGalleryFunction },
              { label: "Upload File", action: launchFilePicker },
              { label: "Take Photo", action: launchCameraFunction },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                onPress={() => {
                  item.action();
                  setShowAttachmentOptions(false);
                }}
                className="px-4 py-2 border-b border-gray-200"
              >
                <Text className="text-gray-700 text-base">{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  // ---  renderBubble to show attachments and open them on press ---
  const renderBubble = (props: any) => {
    const { currentMessage, position } = props;
    return (
      <View>
        {currentMessage.attachments && currentMessage.attachments.length > 0 && (
          <View style={{ marginTop: 4 }}>
            {currentMessage.attachments.map((att: any, idx: number) =>
              att.type === "image" ? (
                <View key={att.url || idx} style={{ maxWidth: "80%", marginBottom: 4, alignSelf: position === 'right' ? 'flex-end' : 'flex-start', width: '100%' }}>
                  <ImageModal
                    source={{ uri: att.url }}
                    resizeMode="contain"
                    style={{
                      width: '100%',
                      aspectRatio: 4/3, 
                      borderRadius: 13,
                      alignSelf: 'stretch',
                      minHeight: 50,
                    }}
                  />
                </View>
              ) : (
                <TouchableOpacity
                  key={att.url}
                  onPress={() => {
                    if (att.url) Linking.openURL(att.url);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 4,
                    backgroundColor: position === "right" ? "#444444ff" : "#cacacaff",
                    minHeight: 40,
                    borderRadius: 8,
                  }}
                >
                  {
                    position === "right" ? (
                    <>
                      <Ionicons name="document-attach" size={20} color="#ffffffff" style={{marginLeft: 6}}/>
                      <Text style={{ marginLeft: 6, color: "#ffffffff", fontSize: 13 }}>
                        {att.name || "Attachment"}
                      </Text>
                      <Text style={{ marginLeft: 6, color: "#ffffffff", fontSize: 10, marginRight: 6 }}>
                        {att.size ? `(${(att.size / 1024).toFixed(1)} KB)` : ""}
                      </Text>
                    </>
                    ) : 
                    <>
                      <Ionicons name="document-attach" size={20} color="#000000ff" style={{marginLeft: 6}}/>
                      <Text style={{ marginLeft: 6, color: "#000000ff", fontSize: 13 }}>
                        {att.name || "Attachment"}
                      </Text>
                      <Text style={{ marginLeft: 6, color: "#000000ff", fontSize: 10, marginRight: 6 }}>
                        {att.size ? `(${(att.size / 1024).toFixed(1)} KB)` : ""}
                      </Text>
                    </>
                  }
                </TouchableOpacity>
              )
            )}
          </View>
        )}
        <Bubble
          {...props}
          wrapperStyle={{
            right: { backgroundColor: "#000000" },
            left: { backgroundColor: "#f0f0f0" },
          }}
          textStyle={{
            right: { color: "white" },
            left: { color: "black" },
          }}
        />
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#000" />
      </SafeAreaView>
    );
  }

  return (
    <>
      <SafeAreaView className="flex-1 bg-white relative">
        <ChatHeader
          userType={userType as "freelancer"}
          name={name}
          avatarUrl={avatarURL}
          status={status}
          onHamburgerPress={() => setMenuOpen((prev) => !prev)}
        />
        {offline && (
          <Text style={{color: 'white', textAlign: 'center', verticalAlign: 'middle', backgroundColor: '#b60606ff' }}>
            You are offline.
          </Text>
        )}

        {menuOpen && (
          <ChatHamburgerMenu
            userType={userType as "freelancer"}
            status={status}
            onOptionSelect={handleOptionSelect}
          />
        )}

        <GiftedChat
          messages={messages}
          onSend={onSend}
          user={{ _id: userId }}
          loadEarlier={hasMore}
          onLoadEarlier={loadEarlierMessages}
          isLoadingEarlier={loadingEarlier}
          showUserAvatar={false}
          minInputToolbarHeight={0}
          renderInputToolbar={renderInputToolbar}
          renderComposer={renderComposer}
          renderSend={renderSend}
          renderActions={renderActions}
          renderBubble={renderBubble}
          renderSystemMessage={(props) => (
            <SystemMessage
              {...props}
              containerStyle={{
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                borderRadius: 10,
                padding: 10,
                marginHorizontal: 20,
              }}
              textStyle={{
                color: "white",
                fontSize: 12,
                textAlign: "center",
                fontFamily: "inter-bold",
              }}
            />
          )}
        />

        {/* Quit Project Modal */}
        <ActionModal
          visible={showQuitModal}
          onClose={() => setShowQuitModal(false)}
          onConfirm={handleQuit}
          message="Please provide a reason for quitting this project. We'll review it before closing the match."
          confirmText="Submit for Review"
          showInput
          confirmButtonClassName="w-full px-4 py-3 rounded-md items-center justify-center bg-red-600"
        />

        {/* Unmatch Modal */}
        <ActionModal
          visible={showUnmatchModal}
          onClose={() => setShowUnmatchModal(false)}
          onConfirm={handleUnmatch}
          message="Are you sure you want to unmatch from this client?"
          confirmText="Unmatch"
          confirmButtonClassName="w-full px-4 py-3 rounded-md items-center justify-center bg-red-600"
        />

        {/* Accept Offer Modal */}
        <ActionModal
          visible={showAcceptModal}
          onClose={() => setShowAcceptModal(false)}
          onConfirm={handleAccept}
          message="Do you want to accept the client's offer?"
          confirmText="Accept"
          confirmButtonClassName="w-full px-4 py-3 rounded-md items-center justify-center bg-green-600"
        />

        {/* Reject Offer Modal */}
        <ActionModal
          visible={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          onConfirm={handleReject}
          message="Do you want to reject the client's offer?"
          confirmText="Reject"
          confirmButtonClassName="w-full px-4 py-3 rounded-md items-center justify-center bg-red-600"
        />

        {/* Feedback Modal */}
        <ActionModal
          visible={showFeedbackModal}
          onClose={() => setShowFeedbackModal(false)}
          onConfirm={handleFeedback}
          header="Feedback"
          message="Please rate and provide feedback for the client."
          showInput
          showStars
          confirmText="Submit Feedback"
        />
      </SafeAreaView>
    </>
  );
}
