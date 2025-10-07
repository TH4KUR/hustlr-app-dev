import { ProfileData } from '@/lib/profile';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { BookOpen, GithubLogo, LinkedinLogo, Trophy } from 'react-native-phosphor';

interface ProfilePreviewModeProps {
  profile: ProfileData;
}

export function ProfilePreviewMode({ profile }: ProfilePreviewModeProps) {
  return (
    <View className="px-5">
      <View className="mt-6">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-4xl font-palatino-bold mr-3">{profile.name || 'Your Name'}</Text>

          <View className="flex-row mr-4">
            {profile.linkedin && (
              <TouchableOpacity
                className="bg-gray-200 p-1 rounded items-center justify-center mr-2"
                onPress={() => Linking.openURL(profile.linkedin)}
              >
                <LinkedinLogo size={18} color="#000" weight="regular" />
              </TouchableOpacity>
            )}
            {profile.github && (
              <TouchableOpacity
                className="bg-gray-200 p-1 rounded items-center justify-center"
                onPress={() => Linking.openURL(profile.github)}
              >
                <GithubLogo size={18} color="#000" weight="regular" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <Text className="font-palatino-medium text-3xl mb-2">{profile.jobtitle || 'Job Title'}</Text>

        {profile.category && (
          <View className="flex-row items-center mb-4">
            <BookOpen size={24} color="#111827" weight="regular" />
            <Text className="font-palatino-bold text-lg text-black ml-2">{profile.category}</Text>
          </View>
        )}

        {profile.skills.length > 0 && (
          <View className="flex-row flex-wrap gap-2 mb-4">
            {profile.skills.map((skill, index) => (
              <View key={index} className="bg-accentBlue px-3 py-2 rounded-2xl">
                <Text className="text-black font-bold font-inter text-xs">{skill}</Text>
              </View>
            ))}
          </View>
        )}

        {profile.description && (
          <Text className="text-base leading-6 mb-6">{profile.description}</Text>
        )}

        {profile.projects.length > 0 && (
          <View className="mb-6">
            <Text className="text-3xl font-palatino-medium mb-4">Projects</Text>
            {profile.projects.map((project, index) => (
              <View key={index} className="bg-gray-100 p-4 rounded-lg mb-4">
                <Text className="text-lg font-bold mb-2">{project.name}</Text>
                <View className="flex-row flex-wrap gap-2 mb-3">
                  {project.skills.map((skill, idx) => (
                    <View key={idx} className="bg-green-600/25 px-2 py-1 rounded-lg">
                      <Text className="text-xs font-semibold">{skill}</Text>
                    </View>
                  ))}
                </View>
                <Text className="text-sm leading-5">{project.description}</Text>
              </View>
            ))}
          </View>
        )}

        {profile.experience.length > 0 && (
          <View className="mb-6">
            <Text className="text-3xl font-palatino-medium mb-4">Experience</Text>
            {profile.experience.map((exp, index) => (
              <View key={index} className="bg-gray-100 p-4 rounded-lg mb-4">
                <Text className="text-lg font-bold mb-2">
                  {exp.company}, {exp.jobTitle}
                </Text>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {exp.skills.map((skill, idx) => (
                    <View key={idx} className="bg-green-600/25 px-2 py-1 rounded-lg">
                      <Text className="text-xs font-semibold">{skill}</Text>
                    </View>
                  ))}
                </View>
                <Text className="text-sm leading-5">{exp.description}</Text>
              </View>
            ))}
          </View>
        )}

        {profile.awards.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center mb-4">
                <Trophy size={24} color="#ca8a04" weight="duotone" />
                <Text className="text-3xl text-black font-palatino-medium ml-2">Awards</Text>
            </View>
            <View className="bg-gray-100 py-3 px-2 rounded-xl">
            {profile.awards.map((award, index) => (
              <View key={index} className="ml-2 mb-2 flex-row items-center">
                <Text className="text-base ml-2">{index+1}. {award}</Text>
              </View>
            ))}
            </View>
          </View>
        )}
      </View>

      {/* <View className="h-20" /> */}
    </View>
  );
}
