import { Text, TextInput, View } from 'react-native';

type FormInputProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'url';
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send' | 'default';
  onSubmitEditing?: () => void;
};

export function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  multiline = false,
  numberOfLines = 1,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
  returnKeyType = 'done',
  onSubmitEditing,
}: FormInputProps) {
  const minHeight = multiline ? numberOfLines * 24 : undefined;
  
  return (
    <View className="mb-2">
      <Text className="text-sm text-gray-700 mb-1">{label}</Text>
      <TextInput
        className={`border rounded-lg px-4 py-3 mb-1 ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        style={minHeight ? { minHeight } : undefined}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical={multiline ? 'top' : 'center'}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        returnKeyType={multiline ? 'default' : returnKeyType}
        onSubmitEditing={onSubmitEditing}
        submitBehavior={multiline ? 'newline' : 'blurAndSubmit'}
        enablesReturnKeyAutomatically={true}
        autoCorrect={false}
      />
      {error && <Text className="text-red-500 text-xs mb-1">{error}</Text>}
      {!error && <View className="mb-1" />}
    </View>
  );
}
