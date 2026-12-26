'use client';

import { Award, BriefcaseBusiness, FolderKanban, GraduationCap, Shapes, UserRound } from 'lucide-react';

import type { Resume } from '@/types/resume';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { PersonalInfoForm } from './PersonalInfoForm';
import { EducationForm } from './EducationForm';
import { ExperienceForm } from './ExperienceForm';
import { SkillsForm } from './SkillsForm';
import { ProjectsForm } from './ProjectsForm';
import { CertificatesForm } from './CertificatesForm';

export interface ResumeFormTabsProps {
  resumeId: string;
  resume: Resume;
  onResumeUpdated: (changes: Partial<Resume>) => void;
}

const sections = [
  { value: 'education', label: 'Pendidikan', icon: GraduationCap, Form: EducationForm },
  { value: 'experience', label: 'Pengalaman', icon: BriefcaseBusiness, Form: ExperienceForm },
  { value: 'skills', label: 'Skill', icon: Shapes, Form: SkillsForm },
  { value: 'projects', label: 'Proyek', icon: FolderKanban, Form: ProjectsForm },
  { value: 'certificates', label: 'Sertifikat', icon: Award, Form: CertificatesForm },
] as const;

const tabs = [
  { value: 'personal', label: 'Info pribadi', icon: UserRound },
  ...sections,
];

export function ResumeFormTabs({ resumeId, resume, onResumeUpdated }: ResumeFormTabsProps) {
  return (
    <Tabs defaultValue="personal" className="@container">
      <TabsList
        aria-label="Bagian resume"
        className="grid h-auto grid-cols-3 gap-1 rounded-2xl bg-muted p-1.5 @min-[680px]:grid-cols-6"
      >
        {tabs.map(({ value, label, icon: Icon }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="min-h-10 cursor-pointer gap-2 rounded-xl px-1 text-xs hover:text-foreground data-[state=active]:bg-white data-[state=active]:text-(--blue) data-[state=active]:shadow-sm @min-[440px]:text-sm dark:data-[state=active]:bg-accent"
          >
            <Icon aria-hidden className="hidden size-4 @min-[420px]:@max-[680px]:block @min-[820px]:block" />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Keep drafts mounted while switching between sections. */}
      <TabsContent value="personal" forceMount className="mt-5 data-[state=inactive]:hidden">
        <PersonalInfoForm resumeId={resumeId} resume={resume} onSaved={onResumeUpdated} />
      </TabsContent>
      {sections.map(({ value, Form }) => (
        <TabsContent
          key={value}
          value={value}
          forceMount
          className="mt-5 rounded-3xl border bg-white p-4 shadow-xs data-[state=inactive]:hidden sm:p-6 dark:bg-card"
        >
          <Form resumeId={resumeId} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default ResumeFormTabs;
