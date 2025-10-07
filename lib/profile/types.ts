import { z } from 'zod';

// Zod schemas for validation
export const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
});

export const experienceSchema = z.object({
  company: z.string().min(1, 'Company name is required'),
  jobTitle: z.string().min(1, 'Job title is required'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
});

export const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  jobtitle: z.string().min(1, 'Job title is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  github: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
  linkedin: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
});

// Type exports
export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>;

export type ProfileData = {
  name: string;
  jobtitle: string;
  category: string;
  description: string;
  skills: string[];
  projects: Project[];
  experience: Experience[];
  awards: string[];
  github: string;
  linkedin: string;
  profileimage: string;
};

export type DeleteAction = {
  type: 'project' | 'experience' | 'award';
  index: number;
} | null;
