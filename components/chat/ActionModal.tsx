import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";

interface ActionModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (data?: { text?: string; rating?: number }) => void;

  header?: string;
  message: string;
  confirmText?: string;
  showInput?: boolean;
  showStars?: boolean;

  boxClassName?: string;
  confirmButtonClassName?: string;
  messageClassName?: string;
  headerClassName?: string;
}

const ActionModal: React.FC<ActionModalProps> = ({
  visible,
  onClose,
  onConfirm,
  header,
  message,
  confirmText = "Confirm",
  showInput = false,
  showStars = false,
  boxClassName,
  confirmButtonClassName,
  messageClassName,
  headerClassName,
}) => {
  const [inputText, setInputText] = useState("");
  const [rating, setRating] = useState(0);
  const [errorText, setErrorText] = useState("");

  const handleConfirm = () => {
    if (showInput || showStars) {
      if (showStars && (rating < 1 || rating > 5)) {
        setErrorText("Please select a rating between 1 and 5 stars.");
        return;
      }

      onConfirm({
        text: showInput ? inputText : undefined,
        rating: showStars ? rating : undefined,
      });
    } else {
      onConfirm();
    }
    setInputText("");
    setRating(0);
  };

  return (
    <Modal
      key={visible ? "visible" : "hidden"}
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      useNativeDriver
      avoidKeyboard={false}
      backdropOpacity={0.5}
      style={{
        justifyContent: "center",
        alignItems: "center",
        margin: 0,
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <View className={boxClassName ?? "bg-black rounded-lg p-6 w-80"}>
          {header && (
            <Text
              className={
                headerClassName ??
                "text-white text-lg font-bold text-center mb-3"
              }
            >
              {header}
            </Text>
          )}
          <Text
            className={
              messageClassName ?? "text-white text-base text-center mb-4"
            }
          >
            {message}
          </Text>
          {showStars && (
            <View className="flex-row justify-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Text
                  key={star}
                  className={`text-xl mx-1 ${
                    star <= rating ? "text-yellow-400" : "text-gray-400"
                  }`}
                  onPress={() => setRating(star)}
                >
                  ★
                </Text>
              ))}
            </View>
          )}
          {showInput && (
            <TextInput
              className="bg-white/10 text-white p-2 rounded-md mb-4 min-h-32 max-h-64 text-base"
              placeholder="Type here..."
              placeholderTextColor="#ccc"
              value={inputText}
              onChangeText={setInputText}
              multiline
              textAlignVertical="top"
              scrollEnabled
            />
          )}
          <View className="mt-4 flex flex-col gap-3 w-full">
            <TouchableOpacity
              className={
                confirmButtonClassName ??
                "w-full px-4 py-3 rounded-md items-center justify-center bg-teal-500"
              }
              onPress={handleConfirm}
            >
              <Text className="text-white font-medium text-base">
                {confirmText}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="w-full px-4 py-3 rounded-md bg-gray-500 items-center justify-center"
              onPress={onClose}
            >
              <Text className="text-white font-medium text-base">Cancel</Text>
            </TouchableOpacity>
          </View>

          <View>
            <Text className="text-xs text-red-600 text-center mt-4">
              {errorText}
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ActionModal;
