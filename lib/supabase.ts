import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

// Replace these with your actual Supabase project credentials
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type ApplicationStatus =
  | "not_completed"
  | "under_review"           // Round 1 - submitted for review
  | "round_2_eligible"       // Round 1 was accepted
  | "round_2_project_selected" // Round 2 project was selected
  | "round_2_under_review"   // Round 2 project was submitted for review
  | "accepted"               // Both rounds accepted and onboarding completed
  | "rejected";

export type SupabaseVettingData = {
  id?: string;
  // First round details
  email: string;
  name: string | null;
  category: string | null;
  college: string | null;
  year: string | null;
  dob: string | null;
  cgpa: number | null;
  linkedin?: string | null;
  github?: string | null;
  location: string | null;
  awards?: string | null;
  skills: string[];
  resume?: string | null;
  transcript?: string | null;
  studentId?: string | null;
  
  // Status tracking
  isComplete?: boolean;
  status?: ApplicationStatus;
  currentStage?: number;
  
  // Second round details
  selectedProjectSanityId?: string | null;
  videoLink?: string | null;
  otherLinks?: string | null;
  projectDeadline?: string | null;
  
  createdAt?: string;
};

// Stage 2 submission data
export type Stage2Data = {
  email: string;
  status?: ApplicationStatus;
  currentStage: number;
  selectedProjectSanityId: string;
  videoLink?: string;
  otherLinks?: string;
};

// Student profile type
export type StudentProfile = {
  id: string;
  authId: string | null;
  user_id?: string | null;
  vettingId?: string | null;
  name: string | null;
  category: string | null;
  jobtitle: string | null;
  description: string | null;
  skills: string[] | null;
  projects: any[] | null;
  experience: any[] | null;
  github: string | null;
  linkedin: string | null;
  awards: string[] | null;
  resumeurl: string | null;
  profileimage: string | null;
  rating: number | null;
  projectscompleted: number;
  isdoingproject: boolean;
  created_at?: string;
};

// Client type
export type Client = {
  id: string;
  name: string | null;
  email: string | null;
  company_name: string | null;
  company_website: string | null;
  verified: boolean;
  profileimage: string | null;
  industry: string | null;
  location: string | null;
  rating: number | null;
  whyworkforus: string | null;
  reviewscount: number | null;
  created_at?: string;
};
