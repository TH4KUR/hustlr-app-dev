import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface MenuOption {
  label: string;
  value: string;
  danger?: boolean;
}

interface ChatHamburgerMenuProps {
  userType: "client" | "freelancer";
  status?:
    | "matched"
    | "offered"
    | "pending"
    | "ongoing"
    | "complete"
    | "terminated"
    | "unmatched"
    | "locked";
  onOptionSelect: (value: string) => void;
}

const ChatHamburgerMenu: React.FC<ChatHamburgerMenuProps> = ({
  userType,
  status = "ongoing",
  onOptionSelect,
}) => {
  let options: MenuOption[] = [];

  if (userType === "client") {
    if (status === "ongoing") {
      options = [
        { label: "View Details", value: "viewDetails" },
        { label: "Mark Project as Complete", value: "markComplete" },
        { label: "Terminate Project", value: "terminate", danger: true },
      ];
    } else if (status === "pending" || status === "offered") {
      options = [
        { label: "View Details", value: "viewDetails" },
        { label: "Terminate Project", value: "terminate", danger: true },
      ];
    } else if (status === "matched" || status === "locked") {
      options = [
        { label: "View Details", value: "viewDetails" },
        { label: "Unmatch", value: "unmatch", danger: true },
      ];
    } else if (
      status === "complete" ||
      status === "terminated" ||
      status === "unmatched"
    ) {
      options = [{ label: "View Details", value: "viewDetails" }];
    }
  } else if (userType === "freelancer") {
    if (status === "ongoing" || status === "pending") {
      options = [
        { label: "View Details", value: "viewDetails" },
        { label: "Quit Project", value: "quit", danger: true },
      ];
    } else if (
      status === "matched" ||
      status === "offered" ||
      status === "locked"
    ) {
      options = [
        { label: "View Details", value: "viewDetails" },
        { label: "Unmatch", value: "unmatch", danger: true },
      ];
    } else if (
      status === "complete" ||
      status === "terminated" ||
      status === "unmatched"
    ) {
      options = [{ label: "View Details", value: "viewDetails" }];
    }
  }

  return (
    <View className="absolute right-4 top-20 bg-white rounded-xl shadow-md z-50 w-56 border border-gray-200">
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          onPress={() => onOptionSelect(option.value)}
          className={`px-4 py-4 border-b border-gray-100 ${option.danger ? "bg-red-50" : ""}`}
        >
          <Text
            className={`text-sm text-center ${
              option.danger ? "text-red-600 font-semibold" : "text-gray-800"
            }`}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default ChatHamburgerMenu;
