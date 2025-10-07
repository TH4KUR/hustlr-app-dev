import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FormInput } from './FormInput';
import { SkillInput } from './SkillInput';
import { SkillTag } from './SkillTag';

type Experience = {
  company: string;
  jobTitle: string;
  skills: string[];
  description: string;
};

type ExperienceModalProps = {
  visible: boolean;
  experience: Experience;
  skillInput: string;
  errors: Record<string, string>;
  onExperienceChange: (experience: Experience) => void;
  onSkillInputChange: (text: string) => void;
  onAddSkill: () => void;
  onRemoveSkill: (index: number) => void;
  onAdd: () => void;
  onCancel: () => void;
  onClearError: (field: string) => void;
};

export function ExperienceModal({
  visible,
  experience,
  skillInput,
  errors,
  onExperienceChange,
  onSkillInputChange,
  onAddSkill,
  onRemoveSkill,
  onAdd,
  onCancel,
  onClearError,
}: ExperienceModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end bg-black/50"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View className="bg-white rounded-t-3xl p-6 h-4/5">
          <Text className="text-2xl font-bold mb-4">Add Experience</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <FormInput
              label="Company"
              value={experience.company}
              onChangeText={(text) => {
                onExperienceChange({ ...experience, company: text });
                onClearError('company');
              }}
              placeholder="Enter company name"
              error={errors.company}
            />

            <FormInput
              label="Job Title"
              value={experience.jobTitle}
              onChangeText={(text) => {
                onExperienceChange({ ...experience, jobTitle: text });
                onClearError('jobTitle');
              }}
              placeholder="Enter job title"
              error={errors.jobTitle}
            />

            <Text className="text-sm text-gray-700 mb-1">Skills Used</Text>
            <SkillInput
              value={skillInput}
              onChangeText={(text) => {
                onSkillInputChange(text);
                onClearError('skills');
              }}
              onAdd={onAddSkill}
              onSubmitEditing={onAddSkill}
              placeholder="e.g., Redux"
              error={errors.skills}
            />

            <View className="flex-row flex-wrap gap-2 mb-3">
              {experience.skills.map((skill, index) => (
                <SkillTag
                  key={index}
                  skill={skill}
                  onRemove={() => onRemoveSkill(index)}
                  colorScheme="green"
                />
              ))}
            </View>

            <FormInput
              label="Description"
              value={experience.description}
              onChangeText={(text) => {
                onExperienceChange({ ...experience, description: text });
                onClearError('description');
              }}
              placeholder="Describe your role... (min 10 characters)"
              error={errors.description}
              multiline
              numberOfLines={4}
            />
          </ScrollView>

          <View className="flex-row gap-3 mt-4">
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
              <Text className="text-white font-semibold">Add Experience</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
