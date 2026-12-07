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
  childhood: TreePine,
  school: GraduationCap,
  work: BriefcaseBusiness,
  family: House,
  turning: Compass,
  wisdom: Feather,
};

interface ChapterIconProps {
  chapterId: string;
  className?: string;
}

export function ChapterIcon({ chapterId, className }: ChapterIconProps) {
  const Icon = ICONS[chapterId] ?? Feather;
  return <Icon className={className} aria-hidden="true" />;
}
