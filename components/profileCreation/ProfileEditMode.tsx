import { FormInput } from '@/components/profileCreation';
import { ProfileData } from '@/lib/profile';
import { Text, TouchableOpacity, View } from 'react-native';
import { ExperienceCard } from './ExperienceCard';
import { ProjectCard } from './ProjectCard';
import { SkillInput } from './SkillInput';
import { SkillTag } from './SkillTag';

interface ProfileEditModeProps {
  profile: ProfileData;
  profileErrors: Record<string, string>;
  currentSkillInput: string;
  onProfileChange: (field: keyof ProfileData, value: any) => void;
  onSkillInputChange: (value: string) => void;
  onAddSkill: () => void;
  onRemoveSkill: (index: number) => void;
  onClearError: (field: string) => void;
  onEditProject: (index: number) => void;
  onRemoveProject: (index: number) => void;
  onAddProjectClick: () => void;
  onEditExperience: (index: number) => void;
  onRemoveExperience: (index: number) => void;
  onAddExperienceClick: () => void;
  onRemoveAward: (index: number) => void;
  onAddAwardClick: () => void;
  onSaveProfile: () => void;
}

export function ProfileEditMode({
  profile,
  profileErrors,
  currentSkillInput,
  onProfileChange,
  onSkillInputChange,
  onAddSkill,
  onRemoveSkill,
  onClearError,
  onEditProject,
  onRemoveProject,
  onAddProjectClick,
  onEditExperience,
  onRemoveExperience,
  onAddExperienceClick,
  onRemoveAward,
  onAddAwardClick,
  onSaveProfile,
}: ProfileEditModeProps) {
  return (
    <>
      <Text className="text-3xl font-palatino-bold mt-6 mb-2 px-5">Build Your Profile</Text>
      <Text className="text-gray-600 mb-6 px-5">
        Stand out to clients and get swiped right on everything
      </Text>

    <View className="h-px w-3/4 mx-auto bg-gray-300 mb-6" />

      {/* Basic Info */}
      <View className="mb-6 px-5">
        <Text className="text-lg font-semibold mb-2">Basic Information</Text>

        <FormInput
          label="Name"
          value={profile.name}
          onChangeText={(text) => {
            onProfileChange('name', text);
            onClearError('name');
          }}
          placeholder="Enter your name"
          error={profileErrors.name}
        />

        <FormInput
          label="Job Title"
          value={profile.jobtitle}
          onChangeText={(text) => {
            onProfileChange('jobtitle', text);
            onClearError('jobtitle');
          }}
          placeholder="e.g., Web Developer"
          error={profileErrors.jobtitle}
        />

        <FormInput
          label="Category"
          value={profile.category}
          onChangeText={(text) => {
            onProfileChange('category', text);
            onClearError('category');
          }}
          placeholder="e.g., CSE, IIIT Hyderabad"
          error={profileErrors.category}
        />

        <FormInput
          label="Description"
          value={profile.description}
          onChangeText={(text) => {
            onProfileChange('description', text);
            onClearError('description');
          }}
          placeholder="Tell us about yourself..."
          error={profileErrors.description}
          multiline
          numberOfLines={6}
        />
      </View>

      {/* Skills */}
      <View className="mb-6 px-5">
        <Text className="text-lg font-semibold mb-2">Skills</Text>
        <Text className="text-xs text-gray-500 mb-2">
          Add skills that showcase your expertise
        </Text>

        <SkillInput
          value={currentSkillInput}
          onChangeText={(text) => {
            onSkillInputChange(text);
            onClearError('skills');
          }}
          onAdd={onAddSkill}
          onSubmitEditing={onAddSkill}
          error={profileErrors.skills}
        />

        <View className="flex-row flex-wrap gap-2">
          {profile.skills.map((skill, index) => (
            <SkillTag
              key={index}
              skill={skill}
              onRemove={() => onRemoveSkill(index)}
              colorScheme="teal"
            />
          ))}
        </View>
      </View>

      {/* Projects */}
      <View className="mb-6 px-5">
        <Text className="text-lg font-semibold mb-2">Projects</Text>
        <Text className="text-xs text-gray-500 mb-3">Showcase your best work</Text>

        {profile.projects.map((project, index) => (
          <ProjectCard
            key={index}
            project={project}
            onEdit={() => onEditProject(index)}
            onRemove={() => onRemoveProject(index)}
          />
        ))}

        <TouchableOpacity
          className="bg-[#111]/90 rounded-lg py-3 items-center"
          onPress={onAddProjectClick}
        >
          <Text className="text-white font-semibold">Add Project</Text>
        </TouchableOpacity>
      </View>

      {/* Experience */}
      <View className="mb-6 px-5">
        <Text className="text-lg font-semibold mb-2">Experience</Text>
        <Text className="text-xs text-gray-500 mb-3">Highlight your expertise</Text>

        {profile.experience.map((exp, index) => (
          <ExperienceCard
            key={index}
            experience={exp}
            onEdit={() => onEditExperience(index)}
            onRemove={() => onRemoveExperience(index)}
          />
        ))}

        <TouchableOpacity
          className="bg-[#111]/90 rounded-lg py-3 items-center"
          onPress={onAddExperienceClick}
        >
          <Text className="text-white font-semibold">Add Experience</Text>
        </TouchableOpacity>
      </View>

      {/* Awards */}
      <View className="mb-6 px-5">
        <Text className="text-lg font-semibold mb-2">Awards</Text>
        <Text className="text-xs text-gray-500 mb-3">Flex your accolades</Text>

        {profile.awards.map((award, index) => (
          <View key={index} className="bg-gray-100 p-3 rounded-lg mb-2 flex-row justify-between items-center">
            <Text className="text-sm flex-1">{award}</Text>
            <TouchableOpacity
              className="bg-red-100 p-2 rounded-lg ml-2"
              onPress={() => onRemoveAward(index)}
            >
              <Text className="text-red-700 text-xs font-semibold">✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          className="bg-[#111]/90 rounded-lg py-3 items-center"
          onPress={onAddAwardClick}
        >
          <Text className="text-white font-semibold">Add Award</Text>
        </TouchableOpacity>
      </View>

      {/* Social Links */}
      <View className="mb-6 px-5">
        <Text className="text-lg font-semibold mb-2">Social Links</Text>
        <Text className="text-xs text-gray-500 mb-3">
          Let clients explore your work
        </Text>

        <FormInput
          label="LinkedIn URL (Optional)"
          value={profile.linkedin}
          onChangeText={(text) => {
            onProfileChange('linkedin', text);
            onClearError('linkedin');
          }}
          placeholder="https://linkedin.com/in/..."
          error={profileErrors.linkedin}
          autoCapitalize="none"
          keyboardType="url"
        />

        <FormInput
          label="GitHub URL (Optional)"
          value={profile.github}
          onChangeText={(text) => {
            onProfileChange('github', text);
            onClearError('github');
          }}
          placeholder="https://github.com/..."
          error={profileErrors.github}
          autoCapitalize="none"
          keyboardType="url"
        />
      </View>

                      <View className="h-px w-3/4 mx-auto bg-gray-300 mb-6" />

      {/* Save Button */}
      <TouchableOpacity
        className="bg-[#111]/90 rounded-lg py-4 items-center mb-4 mx-5"
        onPress={onSaveProfile}
      >
        <Text className="text-white font-bold text-lg">Save Profile</Text>
      </TouchableOpacity>

      <View className="h-20" />
    </>
  );
}
