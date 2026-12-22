export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface Experience {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: string; // "MM/YYYY"
  endDate: string;
  currentlyWorking: boolean;
  description: string;
}

export interface Education {
  institution: string;
  degree: string;
  major: string;
  graduationDate: string; // "MM/YYYY"
  cgpa: string;
  location: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string;
}

export type SkillCategoryId = 'languages' | 'frameworks' | 'databases' | 'cloud' | 'tools' | 'other';

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  skills: string[];
}

export interface Project {
  id: string;
  name: string;
  techStack: string;
  url: string;
  description: string;
  contributions: string;
  results: string;
}

export interface Publication {
  id: string;
  title: string;
  venue: string;
  year: string;
  authors: string;
  url: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  experiences: Experience[];
  education: Education;
  skills: Record<SkillCategoryId, string[]>;
  projects: Project[];
  certifications: Certification[];
  publications: Publication[];
}

export interface SectionScores {
  formatting: number;
  completeness: number;
  keywords: number;
  content: number;
  readability: number;
}

export interface AtsCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface AtsAnalysis {
  score: number;
  sections: SectionScores;
  checks: AtsCheck[];
}

export const emptyEducation: Education = {
  institution: '',
  degree: '',
  major: '',
  graduationDate: '',
  cgpa: '',
  location: '',
};

export const emptyPersonal: PersonalInfo = {
  fullName: '',
  email: '',
  phone: '',
  linkedin: '',
  github: '',
  portfolio: '',
};

export const skillCategoryLabels: Record<SkillCategoryId, string> = {
  languages: 'Programming Languages',
  frameworks: 'Frameworks & Libraries',
  databases: 'Databases',
  cloud: 'Cloud & DevOps',
  tools: 'Developer Tools',
  other: 'Other Technical Skills',
};

export function emptyResume(): ResumeData {
  return {
    personal: { ...emptyPersonal },
    experiences: [],
    education: { ...emptyEducation },
    skills: {
      languages: [],
      frameworks: [],
      databases: [],
      cloud: [],
      tools: [],
      other: [],
    },
    projects: [],
    certifications: [],
    publications: [],
  };
}
