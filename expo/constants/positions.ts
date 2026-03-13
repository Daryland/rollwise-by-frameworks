import { Position, SessionType, TechniqueType } from '@/types';

export const SESSION_TYPES: { value: SessionType; label: string; icon: string }[] = [
  { value: 'gi', label: 'Gi', icon: 'shirt' },
  { value: 'nogi', label: 'No-Gi', icon: 'zap' },
  { value: 'openmat', label: 'Open Mat', icon: 'users' },
  { value: 'competition', label: 'Competition', icon: 'trophy' },
  { value: 'seminar', label: 'Seminar', icon: 'graduation-cap' },
  { value: 'solodrill', label: 'Solo Drill', icon: 'repeat' },
];

export const POSITIONS: { value: Position; label: string }[] = [
  { value: 'guard', label: 'Guard' },
  { value: 'closedguard', label: 'Closed Guard' },
  { value: 'openguard', label: 'Open Guard' },
  { value: 'halfguard', label: 'Half Guard' },
  { value: 'mount', label: 'Mount' },
  { value: 'back', label: 'Back' },
  { value: 'sidecontrol', label: 'Side Control' },
  { value: 'turtle', label: 'Turtle' },
  { value: 'standing', label: 'Standing' },
];

export const TECHNIQUE_TYPES: { value: TechniqueType; label: string }[] = [
  { value: 'submission', label: 'Submission' },
  { value: 'sweep', label: 'Sweep' },
  { value: 'pass', label: 'Pass' },
  { value: 'escape', label: 'Escape' },
  { value: 'takedown', label: 'Takedown' },
  { value: 'other', label: 'Other' },
];

export const MOODS = ['😴', '😐', '🙂', '😊', '🔥'];

export const BELT_MAT_TIME_GOALS: Record<string, number> = {
  white: 6000,
  blue: 12000,
  purple: 18000,
  brown: 24000,
  black: 36000,
};
