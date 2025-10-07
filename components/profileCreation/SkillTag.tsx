import { Text, TouchableOpacity } from 'react-native';

type SkillTagProps = {
  skill: string;
  onRemove: () => void;
  colorScheme?: 'teal' | 'yellow' | 'green';
};

export function SkillTag({ skill, onRemove, colorScheme = 'teal' }: SkillTagProps) {
  const colorClasses = {
    teal: 'bg-teal-100 text-teal-800',
    yellow: 'bg-yellow-200 text-yellow-900',
    green: 'bg-green-200 text-green-900',
  };

  const colors = colorClasses[colorScheme];
  const [bgColor, textColor] = colors.split(' ');

  return (
    <TouchableOpacity
      className={`${bgColor} px-3 py-2 rounded-full flex-row items-center`}
      onPress={onRemove}
    >
      <Text className={`${textColor} mr-2`}>{skill}</Text>
      <Text className={`${textColor} font-bold`}>×</Text>
    </TouchableOpacity>
  );
}
