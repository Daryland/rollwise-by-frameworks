export type BeltLevel = 'white' | 'blue' | 'purple' | 'brown' | 'black';

export type SessionType = 'gi' | 'nogi' | 'openmat' | 'competition' | 'seminar' | 'solodrill';

export type Position = 'guard' | 'mount' | 'back' | 'sidecontrol' | 'turtle' | 'standing' | 'halfguard' | 'closedguard' | 'openguard';

export type TechniqueType = 'submission' | 'sweep' | 'pass' | 'escape' | 'takedown' | 'other';

export type RecallRating = 'easy' | 'medium' | 'hard';

export type SparringResult = 'win' | 'loss' | 'draw';

export interface SparringRound {
  id: string;
  result: SparringResult;
  technique?: string;
  partner?: string;
}

export interface Session {
  id: string;
  date: string;
  type: SessionType;
  duration: number;
  mood: number;
  notes: string;
  techniques: string[];
  positions: Position[];
  sparringRounds: SparringRound[];
  partners: string[];
  instructor: string;
  isDraft: boolean;
  createdAt: string;
}

export interface Technique {
  id: string;
  name: string;
  position: Position;
  type: TechniqueType;
  notes: string;
  videoUrl: string;
  timesLogged: number;
  firstLogged: string;
  lastLogged: string;
  linkedSessionIds: string[];
  recallScore: number;
  lastReviewed: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  belt: BeltLevel;
  stripes: number;
  gym: string;
  bio: string;
  profilePhoto: string;
  isPublic: boolean;
  onboardingComplete: boolean;
  createdAt: string;
  notificationsEnabled: boolean;
}

export interface Friend {
  id: string;
  username: string;
  belt: BeltLevel;
  stripes: number;
  streak: number;
  totalSessions: number;
  totalTechniques: number;
  matTimeMinutes: number;
  lastActive: string;
  profilePhoto: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: string;
  requirement: string;
}

export interface ReviewSession {
  id: string;
  date: string;
  techniquesReviewed: string[];
  scores: Record<string, RecallRating>;
}

export interface Challenge {
  id: string;
  challengerId: string;
  challengerName: string;
  challengedId: string;
  challengedName: string;
  type: 'streak' | 'sessions' | 'techniques' | 'mattime';
  duration: number;
  startDate: string;
  endDate: string;
  challengerProgress: number;
  challengedProgress: number;
  winnerId?: string;
  status: 'active' | 'completed' | 'declined';
}

export type FriendRequestStatus = 'pending' | 'accepted' | 'declined';

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUsername: string;
  fromBelt: BeltLevel;
  toUserId: string;
  toUsername: string;
  status: FriendRequestStatus;
  createdAt: string;
}
