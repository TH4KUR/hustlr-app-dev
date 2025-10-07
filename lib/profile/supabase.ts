import { supabase } from '../supabase';
import { ProfileData } from './types';

/**
 * Fetch profile data from Supabase for a given user
 */
export const fetchProfileFromSupabase = async (
  userId: string | null
): Promise<ProfileData | null> => {
  if (!userId) return null;

  try {
    const { data, error } = await supabase
      .from('student_profiles')
      .select('*')
      .eq('authId', userId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }

    if (data) {
      return {
        name: data.name || '',
        jobtitle: data.jobtitle || '',
        category: data.category || '',
        description: data.description || '',
        skills: data.skills || [],
        projects: data.projects || [],
        experience: data.experience || [],
        awards: data.awards || [],
        github: data.github || '',
        linkedin: data.linkedin || '',
        profileimage: data.profileimage || '',
      };
    }
  } catch (err) {
    console.error('Unexpected error fetching profile:', err);
  }

  return null;
};

/**
 * Save or update profile data in Supabase
 */
export const saveProfileToSupabase = async (
  userId: string,
  profile: ProfileData
): Promise<{ success: boolean; error?: any }> => {
  try {
    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from('student_profiles')
      .select('id')
      .eq('authId', userId)
      .single();

    let error = null;

    if (existingProfile) {
      // Update existing profile
      const result = await supabase
        .from('student_profiles')
        .update({
          name: profile.name,
          jobtitle: profile.jobtitle,
          category: profile.category,
          description: profile.description,
          skills: profile.skills,
          projects: profile.projects,
          experience: profile.experience,
          awards: profile.awards,
          github: profile.github,
          linkedin: profile.linkedin,
          profileimage: profile.profileimage,
        })
        .eq('authId', userId);

      error = result.error;
    } else {
      // Insert new profile
      const result = await supabase.from('student_profiles').insert({
        authId: userId,
        name: profile.name,
        jobtitle: profile.jobtitle,
        category: profile.category,
        description: profile.description,
        skills: profile.skills,
        projects: profile.projects,
        experience: profile.experience,
        awards: profile.awards,
        github: profile.github,
        linkedin: profile.linkedin,
        profileimage: profile.profileimage,
      });

      error = result.error;
    }

    if (error) {
      console.error('Error saving profile:', error);
      return { success: false, error };
    }

    return { success: true };
  } catch (err) {
    console.error('Unexpected error saving profile:', err);
    return { success: false, error: err };
  }
};
