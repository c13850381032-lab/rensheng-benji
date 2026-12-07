import {
  BriefcaseBusiness,
  Compass,
  Feather,
  GraduationCap,
  House,
  TreePine,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  origins: House,
  childhood: TreePine,
  school: GraduationCap,
  work: BriefcaseBusiness,
  relationships: House,
  family: House,
  turning: Compass,
  skills: Feather,
  present: TreePine,
  legacy: Feather,
};

interface ChapterIconProps {
  chapterId: string;
  className?: string;
}

export function ChapterIcon({ chapterId, className }: ChapterIconProps) {
  const Icon = ICONS[chapterId] ?? Feather;
  return <Icon className={className} aria-hidden="true" />;
}
