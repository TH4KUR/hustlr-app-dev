import {
  AwardModal,
  ConfirmationModal,
  ExperienceModal,
  ProfileEditMode,
  ProfilePreviewMode,
  ProjectModal,
} from '@/components/profileCreation';
import { useOnboardingStore } from '@/hooks/use-onboarding-store';
import {
  addSkillToArray,
  createEmptyProfile,
  DeleteAction,
  Experience,
  experienceSchema,
  fetchProfileFromSupabase,
  hasUnsavedChanges,
  parseValidationErrors,
  ProfileData,
  profileSchema,
  Project,
  projectSchema,
  removeItemFromArray,
  removeSkillFromArray,
  saveProfileToSupabase,
  updateItemInArray,
} from '@/lib/profile';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileCreation() {
  const { userId } = useOnboardingStore();
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [allowNavigation, setAllowNavigation] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showUnsavedChangesModal, setShowUnsavedChangesModal] = useState(false);
  const [deleteAction, setDeleteAction] = useState<DeleteAction>(null);
  const [currentSkillInput, setCurrentSkillInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [initialProfile, setInitialProfile] = useState<ProfileData | null>(null);

 
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [projectErrors, setProjectErrors] = useState<Record<string, string>>({});
  const [experienceErrors, setExperienceErrors] = useState<Record<string, string>>({});

  const [profile, setProfile] = useState<ProfileData>(createEmptyProfile());

 
  useEffect(() => {
    const fetchProfile = async () => {
      const profileData = await fetchProfileFromSupabase(userId);
      if (profileData) {
        setProfile(profileData);
        setInitialProfile(profileData);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [userId]);

 
  const [newProject, setNewProject] = useState<Project>({
    name: '',
    skills: [],
    description: '',
  });
  const [projectSkillInput, setProjectSkillInput] = useState('');
  const [editingProjectIndex, setEditingProjectIndex] = useState<number | null>(null);

 
  const [newExperience, setNewExperience] = useState<Experience>({
    company: '',
    jobTitle: '',
    skills: [],
    description: '',
  });
  const [experienceSkillInput, setExperienceSkillInput] = useState('');
  const [editingExperienceIndex, setEditingExperienceIndex] = useState<number | null>(null);

 
  const [newAward, setNewAward] = useState('');

  const addSkillToProfile = () => {
    const updatedSkills = addSkillToArray(profile.skills, currentSkillInput);
    if (updatedSkills !== profile.skills) {
      setProfile({ ...profile, skills: updatedSkills });
      setCurrentSkillInput('');
    }
  };

  const removeSkillFromProfile = (index: number) => {
    setProfile({ ...profile, skills: removeSkillFromArray(profile.skills, index) });
  };

  const addProjectSkill = () => {
    const updatedSkills = addSkillToArray(newProject.skills, projectSkillInput);
    if (updatedSkills !== newProject.skills) {
      setNewProject({ ...newProject, skills: updatedSkills });
      setProjectSkillInput('');
    }
  };

  const removeProjectSkill = (index: number) => {
    setNewProject({ ...newProject, skills: removeSkillFromArray(newProject.skills, index) });
  };

  const addProject = () => {
    Keyboard.dismiss();
    
    const result = projectSchema.safeParse(newProject);
    if (!result.success) {
      setProjectErrors(parseValidationErrors(result.error));
      return;
    }

    const updatedProjects = editingProjectIndex !== null
      ? updateItemInArray(profile.projects, editingProjectIndex, newProject)
      : [...profile.projects, newProject];

    setProfile({ ...profile, projects: updatedProjects });
    setEditingProjectIndex(null);
    setNewProject({ name: '', skills: [], description: '' });
    setProjectErrors({});
    setShowProjectModal(false);
  };

  const editProject = (index: number) => {
    setNewProject(profile.projects[index]);
    setEditingProjectIndex(index);
    setShowProjectModal(true);
  };

  const removeProject = (index: number) => {
    setDeleteAction({ type: 'project', index });
    setShowConfirmModal(true);
  };

  const addExperienceSkill = () => {
    const updatedSkills = addSkillToArray(newExperience.skills, experienceSkillInput);
    if (updatedSkills !== newExperience.skills) {
      setNewExperience({ ...newExperience, skills: updatedSkills });
      setExperienceSkillInput('');
    }
  };

  const removeExperienceSkill = (index: number) => {
    setNewExperience({ ...newExperience, skills: removeSkillFromArray(newExperience.skills, index) });
  };

  const addExperience = () => {
    Keyboard.dismiss();
    
    const result = experienceSchema.safeParse(newExperience);
    if (!result.success) {
      setExperienceErrors(parseValidationErrors(result.error));
      return;
    }

    const updatedExperience = editingExperienceIndex !== null
      ? updateItemInArray(profile.experience, editingExperienceIndex, newExperience)
      : [...profile.experience, newExperience];

    setProfile({ ...profile, experience: updatedExperience });
    setEditingExperienceIndex(null);
    setNewExperience({ company: '', jobTitle: '', skills: [], description: '' });
    setExperienceErrors({});
    setShowExperienceModal(false);
  };

  const editExperience = (index: number) => {
    setNewExperience(profile.experience[index]);
    setEditingExperienceIndex(index);
    setShowExperienceModal(true);
  };

  const removeExperience = (index: number) => {
    setDeleteAction({ type: 'experience', index });
    setShowConfirmModal(true);
  };

  const addAward = () => {
    Keyboard.dismiss();
    
    if (newAward.trim()) {
      setProfile({
        ...profile,
        awards: [...profile.awards, newAward.trim()],
      });
      setNewAward('');
      setShowAwardModal(false);
    }
  };

  const removeAward = (index: number) => {
    setDeleteAction({ type: 'award', index });
    setShowConfirmModal(true);
  };

  const confirmDelete = () => {
    if (!deleteAction) return;

    const { type, index } = deleteAction;
    switch (type) {
      case 'project':
        setProfile({ ...profile, projects: removeItemFromArray(profile.projects, index) });
        break;
      case 'experience':
        setProfile({ ...profile, experience: removeItemFromArray(profile.experience, index) });
        break;
      case 'award':
        setProfile({ ...profile, awards: removeItemFromArray(profile.awards, index) });
        break;
    }

    setShowConfirmModal(false);
    setDeleteAction(null);
  };

  const cancelDelete = () => {
    setShowConfirmModal(false);
    setDeleteAction(null);
  };

  const handleDiscardAndExit = () => {
    setShowUnsavedChangesModal(false);
   
    setAllowNavigation(true);
   
    setTimeout(() => router.back(), 0);
  };

  const handleSaveAndExitForPrevent = async () => {
    // Validate profile before saving
    const result = profileSchema.safeParse({
      name: profile.name,
      jobtitle: profile.jobtitle,
      category: profile.category,
      description: profile.description,
      skills: profile.skills,
      github: profile.github,
      linkedin: profile.linkedin,
    });

    if (!result.success) {
      setProfileErrors(parseValidationErrors(result.error));
      setShowUnsavedChangesModal(false);
      alert('Please fix the validation errors before saving.');
      return;
    }

    // If validation passes, save and exit
    const saved = await saveProfile();
    if (saved) {
      setShowUnsavedChangesModal(false);
      setAllowNavigation(true);
      setTimeout(() => router.back(), 0);
    } else {
      setShowUnsavedChangesModal(false);
    }
  };

 
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!allowNavigation && hasUnsavedChanges(profile, initialProfile)) {
        setShowUnsavedChangesModal(true);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [profile, initialProfile, allowNavigation]);

 
  useFocusEffect(
    useCallback(() => {
      return () => {
        // This provides cleanup when screen loses focus
      };
    }, [])
  );

 
  const clearProfileError = (field: string) => {
    setProfileErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  const clearProjectError = (field: string) => {
    setProjectErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  const clearExperienceError = (field: string) => {
    setExperienceErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

 
  const saveProfile = async (): Promise<boolean> => {
   
    const result = profileSchema.safeParse({
      name: profile.name,
      jobtitle: profile.jobtitle,
      category: profile.category,
      description: profile.description,
      skills: profile.skills,
      github: profile.github,
      linkedin: profile.linkedin,
    });

    if (!result.success) {
      setProfileErrors(parseValidationErrors(result.error));
      return false;
    }

    if (!userId) {
      alert('Error: User not authenticated');
      return false;
    }

    const { success } = await saveProfileToSupabase(userId, profile);

    if (success) {
      setProfileErrors({});
      setInitialProfile(profile);
      alert('Profile saved successfully!');
      console.log('Profile saved successfully:', profile);
      return true;
    } else {
      alert('Failed to save profile. Please try again.');
      return false;
    }
  };

  const handleProfileChange = (field: keyof ProfileData, value: any) => {
    setProfile({ ...profile, [field]: value });
  };



 
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <StatusBar barStyle="dark-content" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#14b8a6" />
          <Text className="mt-4 text-gray-600">Fetching Profle Data</Text>
        </View>
      </SafeAreaView>
    );
  }

return (
  <SafeAreaView className="flex-1 bg-white" edges={['top']} >
    <StatusBar barStyle="dark-content" />

    <View className="flex-1">
        {/* Header with Mode Toggle */}
        <View className="px-5 py-4 border-b border-gray-200">
          {/* <View className="flex-row items-center mb-3">
            <TouchableOpacity onPress={handleBackPress} className="mr-3">
              <Text className="text-teal-600 text-lg font-semibold">← Back</Text>
            </TouchableOpacity>
          </View> */}
          <View className="flex-row justify-between items-center">
            <Text className="text-xl font-bold font-inter">Profile Creation</Text>
            <View className="flex-row bg-gray-100 rounded-lg p-1">
              <TouchableOpacity
                className={`px-4 py-2 rounded-md ${
                  mode === 'edit' ? 'bg-white' : ''
                }`}
                onPress={() => setMode('edit')}
              >
                <Text
                  className={`font-semibold ${
                    mode === 'edit' ? 'text-teal-600' : 'text-gray-600'
                  }`}
                >
                  Edit
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`px-4 py-2 rounded-md ${
                  mode === 'preview' ? 'bg-white' : ''
                }`}
                onPress={() => setMode('preview')}
              >
                <Text
                  className={`font-semibold ${
                    mode === 'preview' ? 'text-teal-600' : 'text-gray-600'
                  }`}
                >
                  Preview
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Scrollable content with proper keyboard avoidance */}
        <KeyboardAvoidingView
          className="flex-1"
          behavior="padding"
          keyboardVerticalOffset={Platform.OS === 'ios' ? 150 : 80}
          enabled={true}
          
        >
          <ScrollView
            className="flex-1 bg-white"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            {mode === 'edit' ? (
              <ProfileEditMode
                profile={profile}
                profileErrors={profileErrors}
                currentSkillInput={currentSkillInput}
                onProfileChange={handleProfileChange}
                onSkillInputChange={setCurrentSkillInput}
                onAddSkill={addSkillToProfile}
                onRemoveSkill={removeSkillFromProfile}
                onClearError={clearProfileError}
                onEditProject={editProject}
                onRemoveProject={removeProject}
                onAddProjectClick={() => {
                  setEditingProjectIndex(null);
                  setShowProjectModal(true);
                }}
                onEditExperience={editExperience}
                onRemoveExperience={removeExperience}
                onAddExperienceClick={() => {
                  setEditingExperienceIndex(null);
                  setShowExperienceModal(true);
                }}
                onRemoveAward={removeAward}
                onAddAwardClick={() => setShowAwardModal(true)}
                onSaveProfile={saveProfile}
              />
            ) : (
              <ProfilePreviewMode profile={profile} />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>

    {/* Modals */}
    <ProjectModal
      visible={showProjectModal}
      project={newProject}
      skillInput={projectSkillInput}
      errors={projectErrors}
      onProjectChange={setNewProject}
      onSkillInputChange={setProjectSkillInput}
      onAddSkill={addProjectSkill}
      onRemoveSkill={removeProjectSkill}
      onAdd={addProject}
      onCancel={() => {
        setShowProjectModal(false);
        setNewProject({ name: '', skills: [], description: '' });
        setProjectErrors({});
        setEditingProjectIndex(null);
      }}
      onClearError={clearProjectError}
    />

    <ExperienceModal
      visible={showExperienceModal}
      experience={newExperience}
      skillInput={experienceSkillInput}
      errors={experienceErrors}
      onExperienceChange={setNewExperience}
      onSkillInputChange={setExperienceSkillInput}
      onAddSkill={addExperienceSkill}
      onRemoveSkill={removeExperienceSkill}
      onAdd={addExperience}
      onCancel={() => {
        setShowExperienceModal(false);
        setNewExperience({
          company: '',
          jobTitle: '',
          skills: [],
          description: '',
        });
        setExperienceErrors({});
        setEditingExperienceIndex(null);
      }}
      onClearError={clearExperienceError}
    />

    <AwardModal
      visible={showAwardModal}
      award={newAward}
      onAwardChange={setNewAward}
      onAdd={addAward}
      onCancel={() => {
        setShowAwardModal(false);
        setNewAward('');
      }}
    />

    <ConfirmationModal
      visible={showConfirmModal}
      title="Confirm Delete"
      message={`Are you sure you want to delete this ${deleteAction?.type || 'item'}? This action cannot be undone.`}
      confirmText="Delete"
      cancelText="Cancel"
      onConfirm={confirmDelete}
      onCancel={cancelDelete}
    />

    {/* Unsaved Changes Modal */}
    <Modal visible={showUnsavedChangesModal} animationType="fade" transparent={true}>
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white rounded-2xl p-6 mx-5 w-4/5 max-w-sm">
          <Text className="text-xl font-bold mb-3 text-center">Unsaved Changes</Text>
          <Text className="text-base text-gray-600 mb-6 text-center leading-6">
            You have unsaved changes. Do you want to save them before leaving? Note: Changes must pass validation to be saved.
          </Text>

          <View className="gap-3">
            <TouchableOpacity
              className="bg-teal-500 rounded-lg py-3 items-center"
              onPress={handleSaveAndExitForPrevent}
            >
              <Text className="text-white font-semibold">Save & Exit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-red-500 rounded-lg py-3 items-center"
              onPress={handleDiscardAndExit}
            >
              <Text className="text-white font-semibold">Discard Changes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-gray-200 rounded-lg py-3 items-center"
              onPress={() => {
                setShowUnsavedChangesModal(false);
                setAllowNavigation(false);
              }}
            >
              <Text className="font-semibold text-gray-700">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  </SafeAreaView>
);
}