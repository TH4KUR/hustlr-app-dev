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

type Project = {
  name: string;
  skills: string[];
  description: string;
};

type ProjectModalProps = {
  visible: boolean;
  project: Project;
  skillInput: string;
  errors: Record<string, string>;
  onProjectChange: (project: Project) => void;
  onSkillInputChange: (text: string) => void;
  onAddSkill: () => void;
  onRemoveSkill: (index: number) => void;
  onAdd: () => void;
  onCancel: () => void;
  onClearError: (field: string) => void;
};

export function ProjectModal({
  visible,
  project,
  skillInput,
  errors,
  onProjectChange,
  onSkillInputChange,
  onAddSkill,
  onRemoveSkill,
  onAdd,
  onCancel,
  onClearError,
}: ProjectModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end bg-black/50"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View className="bg-white rounded-t-3xl p-6 h-4/5">
          <Text className="text-2xl font-bold mb-4">Add Project</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <FormInput
              label="Project Name"
              value={project.name}
              onChangeText={(text) => {
                onProjectChange({ ...project, name: text });
                onClearError('name');
              }}
              placeholder="Enter project name"
              error={errors.name}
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
              error={errors.skills}
            />

            <View className="flex-row flex-wrap gap-2 mb-3">
              {project.skills.map((skill, index) => (
                <SkillTag
                  key={index}
                  skill={skill}
                  onRemove={() => onRemoveSkill(index)}
                  colorScheme="yellow"
                />
              ))}
            </View>

            <FormInput
              label="Description"
              value={project.description}
              onChangeText={(text) => {
                onProjectChange({ ...project, description: text });
                onClearError('description');
              }}
              placeholder="Describe your project... (min 10 characters)"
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
              <Text className="text-white font-semibold">Add Project</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
