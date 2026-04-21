// src/types/index.ts — Types complets HUNTII

// ─────────────────────────────────────────
// ABONNEMENTS
// ─────────────────────────────────────────
export type SubscriptionTier = 'free' | 'premium' | 'premium_plus';
export type BlurLevel = 'full' | 'semi' | 'none';

export interface Subscription {
  tier: SubscriptionTier;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  weeklyRevealCount: number;
  weeklyRevealReset: string;
  dailyProfileViews: number;
  dailyViewsReset: string;
}

export const SUBSCRIPTION_LIMITS = {
  free: {
    dailyProfileViews: 10,
    weeklyReveals: 0,
    canSeeWhoViewed: false,
    profileBlurLevel: 'full' as BlurLevel,
    extraInfo: false,
    boostVisibility: false,
    price: 0,
  },
  premium: {
    dailyProfileViews: Infinity,
    weeklyReveals: 6,
    canSeeWhoViewed: true,
    profileBlurLevel: 'semi' as BlurLevel,
    extraInfo: true,
    boostVisibility: true,
    price: 9.99,
  },
  premium_plus: {
    dailyProfileViews: Infinity,
    weeklyReveals: Infinity,
    canSeeWhoViewed: true,
    profileBlurLevel: 'semi' as BlurLevel,
    extraInfo: true,
    boostVisibility: true,
    price: 14.99,
  },
};

// ─────────────────────────────────────────
// GÉOLOCALISATION
// ─────────────────────────────────────────
export interface Location {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  geohash: string;
}

// ─────────────────────────────────────────
// UTILISATEUR
// ─────────────────────────────────────────
export type Gender = 'woman' | 'man' | 'non-binary' | 'other';
export type RelationshipType = 'serious' | 'casual' | 'friendship' | 'open';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  firstName: string;
  birthDate: string;
  age: number;
  gender: Gender;
  genderPreference: Gender | 'all';
  location: Location;
  bio: string;
  interests: string[];
  relationshipType: RelationshipType;
  photoURL: string;
  photos: string[];
  onboardingCompleted: boolean;
  createdAt: string;
  lastActive: string;
  isVerified: boolean;
  isBlocked: boolean;
  isSuspended: boolean;
  suspensionCount: number;
  reportCount: number;
  subscription: Subscription;
  settings: UserSettings;
  boostActiveUntil?: string;
  boostScore: number;
  gdprConsent: boolean;
  gdprConsentDate: string;
  dataExportRequested?: boolean;
  deletionRequested?: boolean;
}

export interface UserSettings {
  ageMin: number;
  ageMax: number;
  distanceMax: number;
  genderFilter: Gender | 'all';
  showMe: boolean;
  notifications: NotificationSettings;
  language: string;
  showLastActive: boolean;
  showDistance: boolean;
}

export interface NotificationSettings {
  newLike: boolean;
  newMatch: boolean;
  newMessage: boolean;
  selfieRevealed: boolean;
  boostExpiring: boolean;
  inactiveReminder: boolean;
  pushToken?: string;
}

// ─────────────────────────────────────────
// LIKE / MATCH
// ─────────────────────────────────────────
export type LikeType = 'simple' | 'withSelfie';

export interface Like {
  id: string;
  fromUid: string;
  toUid: string;
  type: LikeType;
  selfieURL?: string;
  selfieRevealed: boolean;
  createdAt: string;
}

export interface Match {
  id: string;
  users: [string, string];
  userA: string;
  userB: string;
  selfieA?: string;
  selfieB?: string;
  selfiesRevealed: boolean;
  selfieRevealExpiresAt?: string;
  createdAt: string;
  lastMessageAt?: string;
  unreadCount: { [uid: string]: number };
}

// ─────────────────────────────────────────
// MESSAGE
// ─────────────────────────────────────────
export type MessageType = 'text' | 'image' | 'video';

export interface Message {
  id: string;
  matchId: string;
  senderUid: string;
  type: MessageType;
  text?: string;
  mediaURL?: string;
  mediaThumbnail?: string;
  createdAt: string;
  readBy: string[];
}

// ─────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────
export type NotifType =
  | 'new_like'
  | 'new_match'
  | 'new_message'
  | 'selfie_revealed'
  | 'selfie_expiring'
  | 'profile_viewed'
  | 'boost_active'
  | 'inactive_reminder'
  | 'subscription_expiring';

export interface AppNotification {
  id: string;
  uid: string;
  type: NotifType;
  title: string;
  body: string;
  data?: Record<string, string>;
  read: boolean;
  createdAt: string;
}

// ─────────────────────────────────────────
// MODÉRATION
// ─────────────────────────────────────────
export type ReportReason = 'nudity' | 'harassment' | 'fake_profile' | 'spam' | 'other';

export interface Report {
  id: string;
  reporterUid: string;
  reportedUid: string;
  reason: ReportReason;
  details?: string;
  createdAt: string;
  status: 'pending' | 'reviewed' | 'resolved';
  autoSuspended: boolean;
}

export interface Block {
  id: string;
  blockerUid: string;
  blockedUid: string;
  createdAt: string;
}

// ─────────────────────────────────────────
// RECHERCHE / FILTRES
// ─────────────────────────────────────────
export interface SearchFilters {
  ageMin: number;
  ageMax: number;
  distanceMax: number;
  gender: Gender | 'all';
  interests: string[];
  relationshipType: RelationshipType | 'all';
  location?: Location;
}

// ─────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────
export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type OnboardingStackParamList = {
  OnboardingIntro: undefined;
  OnboardingQuiz: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  Matches: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type MainStackParamList = {
  MainTabs: undefined;
  Chat: { matchId: string; otherUser: UserProfile };
  MatchReveal: { match: Match; otherUser: UserProfile };
  Selfie: { toUid: string };
  EditProfile: undefined;
  Search: undefined;
  WhoViewed: undefined;
  Subscription: undefined;
  Notifications: undefined;
  ReportUser: { reportedUid: string; reportedName: string };
};
