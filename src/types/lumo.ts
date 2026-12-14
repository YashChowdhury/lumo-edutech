export type AppRole =
  | 'visitor'
  | 'learner'
  | 'parent'
  | 'teacher'
  | 'coordinator'
  | 'counsellor'
  | 'content_editor'
  | 'finance'
  | 'admin'
  | 'super_admin';

export type CourseType = 'mental-maths' | 'english-eq';
export type AccountStatus = 'Trial' | 'Active' | 'Paused' | 'Ended';
export type GlowThemeId =
  | 'default-glowwood'
  | 'glow-o-ween'
  | 'winter-lights'
  | 'spring-bloom'
  | 'diwali';

export interface GlowBuddyConfig {
  color: string;
  wingStyle: string;
  hat: string;
  glasses: string;
}

export interface LearnerSettings {
  pace: 'Gentle' | 'Standard' | 'Fast';
  reminderTime: string;
  dyslexiaFont: boolean;
  soundEnabled: boolean;
  reduceMotion: boolean;
  showOnLeaderboards: boolean;
}

export interface GlowWheelScores {
  selfAware: number;
  calm: number;
  motivation: number;
  empathy: number;
  social: number;
  lastUpdated: string;
}

export interface Learner {
  id: string;
  lumoId: string;
  familyId: string;
  firstName: string;
  lastName: string;
  dob: string;
  age: number;
  schoolYear: string;
  gender: string;
  city: string;
  country: string;
  courses: CourseType[];
  mathsLevel: number;
  englishLevel: number;
  currentWeek: number;
  currentDay: number;
  unlockedDays: number[];
  completedDays: number[];
  glowPoints: number;
  streak: number;
  fireflies: number;
  badges: string[];
  status: AccountStatus;
  feeStatus: 'Paid' | 'Overdue' | 'Trial';
  validTo: string;
  source: string;
  teacherId: string;
  coordinatorId: string;
  counsellorId: string;
  batchId: string;
  picturePassword: string[];
  buddy: GlowBuddyConfig;
  settings: LearnerSettings;
  glowWheel: GlowWheelScores;
  flags: string[];
  birthday: string;
}

export interface Family {
  id: string;
  parentName: string;
  email: string;
  mobile: string;
  timezone: string;
  parentPin: string;
  channels: string[];
  referralCode: string;
  referralsCount: number;
  paymentMethodLabel: string;
  consentRecorded: boolean;
}

export interface PracticeAttempt {
  id: string;
  learnerId: string;
  setId: string;
  day: number;
  week: number;
  questionText: string;
  rows: number[];
  expectedAnswer: number;
  givenAnswer: number | null;
  correct: boolean;
  retries: number;
  timeSeconds: number;
  mode: 'abacus' | 'mind' | 'flash' | 'listening';
  ruleMissed?: string;
  timestamp: string;
}

export interface Submission {
  id: string;
  learnerId: string;
  learnerName: string;
  lessonId: string;
  lessonTitle: string;
  sentence: string;
  drawingDataUrl?: string;
  voiceNoteLabel?: string;
  checklist: {
    capitalLetter: boolean;
    fullStop: boolean;
    feelingWord: boolean;
  };
  reflectionFeeling?: string;
  reflectionNote?: string;
  status: 'draft' | 'to_review' | 'reviewed';
  createdAt: string;
  feedback?: {
    structure: number;
    accuracy: number;
    expression: number;
    comment: string;
    voiceFeedback?: string;
    teacherName: string;
    reviewedAt: string;
  };
}

export interface ClassSession {
  id: string;
  learnerId?: string;
  learnerName: string;
  batchId?: string;
  batchName?: string;
  teacherId: string;
  teacherName: string;
  course: CourseType;
  levelLabel: string;
  lessonCode: string;
  lessonTitle: string;
  type: 'group' | '1:1' | 'trial' | 'make-up' | 'revision' | 'ptm';
  dateIso: string; // YYYY-MM-DD
  startTimeUk: string; // e.g. "18:30"
  durationMin: number;
  status: 'upcoming' | 'live' | 'completed' | 'rescheduled';
  attendance?: 'Present' | 'Late' | 'Absent' | 'Pending';
  zoomJoinedAt?: string;
  zoomLeftAt?: string;
  feedbackSent?: boolean;
  feedbackSummary?: {
    covered: string;
    homeworkReview: string;
    wentWell: string;
    focusNext: string;
    effort: number;
    outcome: 'Continue next week' | 'Revision added' | 'Repeat week recommended';
    privateNote?: string;
  };
}

export interface RescheduleRequest {
  id: string;
  sessionId: string;
  learnerId: string;
  learnerName: string;
  requestedBy: 'parent' | 'teacher';
  teacherId: string;
  teacherName: string;
  currentSlotLabel: string;
  proposedSlots: string[];
  reason: string;
  note?: string;
  status: 'waiting' | 'approved' | 'declined' | 'alternative_offered';
  approvedSlot?: string;
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  senderRole: 'parent' | 'learner' | 'coordinator' | 'teacher';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface SupportThread {
  id: string;
  title: string;
  subtitle: string;
  queue: 'coordinators' | 'teachers';
  assignee: string;
  status: 'open' | 'closed';
  updatedAt: string;
  learnerId?: string;
  messages: SupportMessage[];
}

export interface Lead {
  id: string;
  parentName: string;
  email: string;
  mobile: string;
  childName: string;
  childYear: string;
  course: CourseType;
  city: string;
  message: string;
  sourcePage: string;
  campaign: string;
  stage: 'New' | 'Contacted' | 'Trial booked' | 'Trial done' | 'Joined' | 'Lost';
  temperature: 'hot' | 'warm' | 'cold';
  owner: string;
  note: string;
  overdue1h: boolean;
  matchedLearnerId?: string;
  trialSlotLabel?: string;
  trialId?: string;
  createdAt: string;
}

export interface SyllabusUnit {
  code: string;
  title: string;
}

export interface SyllabusLevel {
  id: string;
  course: CourseType;
  levelNumber: number;
  title: string;
  subtitle: string;
  ageRange: string;
  units: SyllabusUnit[];
}

export interface LessonBlock {
  id: string;
  name: string;
  type: 'Feel' | 'Learn' | 'Practise' | 'Move' | 'Create' | 'Reflect' | 'Game';
  minutes: number;
  detail: string;
  generatorProfileId?: string;
}

export interface ContentLesson {
  id: string;
  course: CourseType;
  title: string;
  levelLabel: string;
  skills: string;
  mindsetOrEq: string;
  ncRef: string;
  objectives: string;
  parentPrompt: string;
  status: 'Draft' | 'In Review' | 'Live';
  draftVersion: number;
  liveVersion: number;
  blocks: LessonBlock[];
}

export interface GeneratorProfile {
  id: string;
  name: string;
  operation: 'add-sub' | 'add-only' | 'mul';
  digits: number;
  rows: number;
  targetRule: string;
  minUsesPerSum: number;
  allowedRules: string;
  noNegativeTotal: boolean;
  displayMode: 'abacus' | 'mind' | 'flash' | 'listening';
  flashSpeedMs: number;
  timeLimitSec: number;
  answerOptions: number;
  distractorRange: string;
}

export interface ThemeRule {
  scope: 'platform' | 'level' | 'learner';
  targetLabel: string;
  themeId: GlowThemeId;
  fromDate: string;
  toDate: string;
}

export interface PlatformPolicies {
  trialLengthWeeks: number;
  rescheduleNoticeHours: number;
  reschedulesPerMonth: number;
  parentSelfServiceReschedule: boolean;
  joinWindowMinutes: number;
  gracePeriodDays: number;
  refundApprovalLimitGbp: number;
  groupSize: number;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  target?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Teacher' | 'Coordinator' | 'Counsellor' | 'Content editor' | 'Admin' | 'Finance';
  coursesApproved: string[];
  qualifications: string;
  dbsValidTo: string;
  languages: string;
  rating: number;
  twoFactorEnabled: boolean;
  classesThisMonth: number;
  trialsThisMonth: number;
  zoomHours: number;
  rateSet: string;
  adjustmentLabel: string;
  monthlyTotalGbp: number;
  availability: Record<string, string[]>;
}

export interface Batch {
  id: string;
  name: string;
  course: CourseType;
  levelLabel: string;
  teacherId: string;
  teacherName: string;
  slotLabel: string;
  capacity: number;
  learnerIds: string[];
}

export interface ApprovalItem {
  id: string;
  type: 'Leave' | 'Reschedule' | 'Refund';
  title: string;
  detail: string;
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
}

export interface Invoice {
  id: string;
  familyId: string;
  dateLabel: string;
  description: string;
  amountGbp: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface SubscriptionItem {
  id: string;
  familyId: string;
  learnerName: string;
  courseLabel: string;
  cadence: string;
  monthlyPriceGbp: number;
  status: 'Active' | 'Paused' | 'Cancelled' | 'Trial';
  nextPaymentDate: string;
}
