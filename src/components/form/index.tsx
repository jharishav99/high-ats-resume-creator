import { ResumeData, skillCategoryLabels, SkillCategoryId } from '@/types';
import { validEmail, validUrl, validPhone } from '@/lib/ats';
import PersonalSection from './PersonalSection';
import ExperienceSection from './ExperienceSection';
import EducationSection from './EducationSection';
import SkillsSection from './SkillsSection';
import ProjectsSection from './ProjectsSection';
import { CertificationsSection, PublicationsSection } from './AchievementSections';

export function validateResume(data: ResumeData): Record<string, string> {
  const errors: Record<string, string> = {};
  const { personal, education, skills, projects } = data;

  if (!personal.fullName.trim()) errors.fullName = 'Full name is required.';
  if (!validEmail(personal.email)) errors.email = 'Enter a valid email address.';
  if (!validPhone(personal.phone)) errors.phone = 'Enter a valid phone number with country code.';
  if (!validUrl(personal.linkedin)) errors.linkedin = 'Enter a valid URL.';
  if (!validUrl(personal.github)) errors.github = 'Enter a valid URL.';
  if (!validUrl(personal.portfolio)) errors.portfolio = 'Enter a valid URL.';

  if (!education.institution.trim()) errors.institution = 'Institution name is required.';
  if (!education.degree.trim()) errors.degree = 'Degree is required.';
  if (!education.major.trim()) errors.major = 'Major is required.';
  if (!education.graduationDate) errors.graduationDate = 'Graduation date is required.';

  if (Object.values(skills).every((s) => s.length === 0)) {
    errors.skills = 'Add at least a few technical skills.';
  }

  if (projects.length === 0) {
    errors.projects = 'Add at least one project.';
  } else {
    projects.forEach((p) => {
      if (!p.name.trim()) errors[`proj-name-${p.id}`] = 'Project name is required.';
      if (!validUrl(p.url)) errors[`proj-url-${p.id}`] = 'Enter a valid URL.';
    });
  }

  data.experiences.forEach((e) => {
    if (!e.location.trim()) errors[`exp-location-${e.id}`] = 'Location is required.';
    if (!e.currentlyWorking && !e.endDate) errors[`exp-end-${e.id}`] = 'End date is required.';
  });

  data.certifications.forEach((c) => {
    if (validUrl(c.credentialUrl) === false) errors[`cert-url-${c.id}`] = 'Enter a valid URL.';
  });

  return errors;
}

export { PersonalSection, ExperienceSection, EducationSection, SkillsSection, ProjectsSection, CertificationsSection, PublicationsSection, skillCategoryLabels };
export type { SkillCategoryId };
