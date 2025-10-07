import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type AwardModalProps = {
  visible: boolean;
  award: string;
  onAwardChange: (text: string) => void;
  onAdd: () => void;
  onCancel: () => void;
};

export function AwardModal({
  visible,
  award,
  onAwardChange,
  onAdd,
  onCancel,
}: AwardModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end bg-black/50"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View className="bg-white rounded-t-3xl p-6">
          <Text className="text-2xl font-bold mb-4">Add Award</Text>

          <Text className="text-sm text-gray-700 mb-1">Award Name</Text>
          <TextInput
            className="border border-gray-300 rounded-lg px-4 py-3 mb-4"
            placeholder="Enter award name"
            value={award}
            onChangeText={onAwardChange}
          />

          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-gray-200 rounded-lg py-3 items-center"
              onPress={() => {
                Keyboard.dismiss();
                onCancel();
              }}
            >
              <Text className="font-semibold text-gray-700">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-teal-500 rounded-lg py-3 items-center"
              onPress={onAdd}
            >
              <Text className="text-white font-semibold">Add Award</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
