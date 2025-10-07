import { Text, TextInput, TouchableOpacity, View } from 'react-native';

type SkillInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onAdd: () => void;
  placeholder?: string;
  error?: string;
  onSubmitEditing?: () => void;
};

export function SkillInput({
  value,
  onChangeText,
  onAdd,
  placeholder = 'e.g., React',
  error,
  onSubmitEditing,
}: SkillInputProps) {
  return (
    <View>
      <View className="flex-row mb-1">
        <TextInput
          className={`flex-1 border rounded-lg px-4 py-3 mr-2 ${
            error ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          returnKeyType="done"
          submitBehavior="blurAndSubmit"
          enablesReturnKeyAutomatically={true}
          autoCorrect={false}
          autoCapitalize="none"
        />
        <TouchableOpacity
          className="bg-teal-500 rounded-lg px-6 justify-center"
          onPress={onAdd}
        >
          <Text className="text-white font-semibold">Add</Text>
        </TouchableOpacity>
      </View>
      {error && <Text className="text-red-500 text-xs mb-2">{error}</Text>}
      {!error && <View className="mb-2" />}
    </View>
  );
}
