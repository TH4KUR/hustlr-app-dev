import {
  Keyboard,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type ConfirmationModalProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmationModal({
  visible,
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white rounded-2xl p-6 mx-5 w-4/5 max-w-sm">
          <Text className="text-xl font-bold mb-3 text-center">{title}</Text>
          <Text className="text-base text-gray-600 mb-6 text-center leading-6">
            {message}
          </Text>

          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-gray-200 rounded-lg py-3 items-center"
              onPress={() => {
                Keyboard.dismiss();
                onCancel();
              }}
            >
              <Text className="font-semibold text-gray-700">{cancelText}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-red-500 rounded-lg py-3 items-center"
              onPress={() => {
                Keyboard.dismiss();
                onConfirm();
              }}
            >
              <Text className="text-white font-semibold">{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
