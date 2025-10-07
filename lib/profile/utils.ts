import { ProfileData } from './types';

/**
 * Check if there are unsaved changes by comparing current and initial profile
 */
export const hasUnsavedChanges = (
  currentProfile: ProfileData,
  initialProfile: ProfileData | null
): boolean => {
  if (!initialProfile) return false;
  return JSON.stringify(currentProfile) !== JSON.stringify(initialProfile);
};

/**
 * Add a skill to an array if it's not empty
 */
export const addSkillToArray = (
  currentSkills: string[],
  newSkill: string
): string[] => {
  const trimmed = newSkill.trim();
  if (!trimmed) return currentSkills;
  return [...currentSkills, trimmed];
};

/**
 * Remove a skill from an array by index
 */
export const removeSkillFromArray = (
  skills: string[],
  index: number
): string[] => {
  return skills.filter((_, i) => i !== index);
};

/**
 * Remove an item from an array by index (generic)
 */
export const removeItemFromArray = <T>(items: T[], index: number): T[] => {
  return items.filter((_, i) => i !== index);
};

/**
 * Update an item in an array by index
 */
export const updateItemInArray = <T>(
  items: T[],
  index: number,
  newItem: T
): T[] => {
  const updated = [...items];
  updated[index] = newItem;
  return updated;
};

/**
 * Create an empty profile object
 */
export const createEmptyProfile = (): ProfileData => ({
  name: '',
  jobtitle: '',
  category: '',
  description: '',
  skills: [],
  projects: [],
  experience: [],
  awards: [],
  github: '',
  linkedin: '',
  profileimage: '',
});
