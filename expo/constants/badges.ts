import { Badge } from '@/types';

export const BADGE_DEFINITIONS: Omit<Badge, 'earned' | 'earnedDate'>[] = [
  {
    id: 'first_roll',
    name: 'First Roll',
    description: 'Log your first session',
    icon: 'swords',
    requirement: 'Log 1 session',
  },
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: '7-day training streak',
    icon: 'flame',
    requirement: '7-day streak',
  },
  {
    id: 'monthly_grind',
    name: 'Monthly Grind',
    description: '30-day training streak',
    icon: 'trophy',
    requirement: '30-day streak',
  },
  {
    id: 'technique_collector',
    name: 'Technique Collector',
    description: 'Log 25 unique techniques',
    icon: 'library',
    requirement: '25 techniques',
  },
  {
    id: 'the_professor',
    name: 'The Professor',
    description: 'Log 100 unique techniques',
    icon: 'graduation-cap',
    requirement: '100 techniques',
  },
  {
    id: 'mat_rat',
    name: 'Mat Rat',
    description: 'Log 50 sessions',
    icon: 'rat',
    requirement: '50 sessions',
  },
  {
    id: 'submission_artist',
    name: 'Submission Artist',
    description: '10 submission wins logged',
    icon: 'target',
    requirement: '10 submissions',
  },
  {
    id: 'challenge_champion',
    name: 'Challenge Champion',
    description: 'Win 3 friend challenges',
    icon: 'medal',
    requirement: '3 challenge wins',
  },
  {
    id: 'competition_ready',
    name: 'Competition Ready',
    description: 'Log a competition session',
    icon: 'shield',
    requirement: '1 competition session',
  },
  {
    id: 'black_belt_mind',
    name: 'Black Belt Mind',
    description: 'Complete 30 review sessions',
    icon: 'brain',
    requirement: '30 reviews',
  },
];
