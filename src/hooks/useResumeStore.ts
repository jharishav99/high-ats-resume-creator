import { useCallback, useEffect, useRef, useState } from 'react';
import { ResumeData, emptyResume } from '@/types';

const STORAGE_KEY = 'faang-resume-creator:v1';
const AI_FLAG_KEY = 'faang-resume-creator:ai:v1';

export function useResumeStore() {
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ResumeData>;
        return { ...emptyResume(), ...parsed };
      }
    } catch {
      // corrupted storage falls through to a fresh resume
    }
    return emptyResume();
  });

  const [aiApplied, setAiApplied] = useState(() => localStorage.getItem(AI_FLAG_KEY) === '1');

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        localStorage.setItem(AI_FLAG_KEY, aiApplied ? '1' : '0');
      } catch {
        // storage full or unavailable; preview still works in memory
      }
    }, 400);
  }, [data, aiApplied]);

  const updatePersonal = useCallback((patch: Partial<ResumeData['personal']>) => {
    setData((d) => ({ ...d, personal: { ...d.personal, ...patch } }));
  }, []);

  const updateEducation = useCallback((patch: Partial<ResumeData['education']>) => {
    setData((d) => ({ ...d, education: { ...d.education, ...patch } }));
  }, []);

  const updateSkills = useCallback((category: keyof ResumeData['skills'], skills: string[]) => {
    setData((d) => ({ ...d, skills: { ...d.skills, [category]: skills } }));
  }, []);

  return { data, setData, aiApplied, setAiApplied, updatePersonal, updateEducation, updateSkills };
}
