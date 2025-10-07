import { Text, TouchableOpacity, View } from 'react-native';
import { PencilSimple, Trash } from 'react-native-phosphor';

type Experience = {
  company: string;
  jobTitle: string;
  skills: string[];
  description: string;
};

type ExperienceCardProps = {
  experience: Experience;
  onEdit?: () => void;
  onRemove?: () => void;
};

export function ExperienceCard({ experience, onEdit, onRemove }: ExperienceCardProps) {
  return (
    <View className="bg-gray-100 p-4 rounded-lg mb-3">
      <View className="flex-row justify-between items-start mb-2">
        <Text className="font-semibold text-base flex-1">
          {experience.company}, {experience.jobTitle}
        </Text>
        {(onEdit || onRemove) && (
          <View className="flex-row gap-2">
            {onEdit && (
              <TouchableOpacity
                className=" bg-blue-100 p-[0.4rem] rounded-lg"
                onPress={onEdit}
              >
                <PencilSimple size={16} color="#1d4ed8" weight="regular" />
              </TouchableOpacity>
            )}
            {onRemove && (
              <TouchableOpacity
                className="bg-red-100  p-[0.4rem] rounded-lg"
                onPress={onRemove}
              >
                <Trash size={16} color="#b91c1c" weight="regular" />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
      <View className="flex-row flex-wrap gap-2 my-2">
        {experience.skills.map((skill, idx) => (
          <View key={idx} className="bg-green-200 px-2 py-1 rounded">
            <Text className="text-xs">{skill}</Text>
          </View>
        ))}
      </View>
      <Text className="text-sm text-gray-700">{experience.description}</Text>
    </View>
  );
}
