import type {
  ApprovalItem,
  AuditEntry,
  Batch,
  ClassSession,
  ContentLesson,
  Family,
  GeneratorProfile,
  Invoice,
  Lead,
  Learner,
  PlatformPolicies,
  PracticeAttempt,
  RescheduleRequest,
  StaffMember,
  Submission,
  SubscriptionItem,
  SupportThread,
  SyllabusLevel,
  ThemeRule,
} from '../types/lumo';

export interface LumoDatabase {
  families: Family[];
  learners: Learner[];
  staff: StaffMember[];
  batches: Batch[];
  sessions: ClassSession[];
  attempts: PracticeAttempt[];
  submissions: Submission[];
  reschedules: RescheduleRequest[];
  approvals: ApprovalItem[];
  threads: SupportThread[];
  leads: Lead[];
  syllabus: SyllabusLevel[];
  contentLessons: ContentLesson[];
  generatorProfiles: GeneratorProfile[];
  themes: ThemeRule[];
  policies: PlatformPolicies;
  subscriptions: SubscriptionItem[];
  invoices: Invoice[];
  auditLog: AuditEntry[];
  notifications: Array<{ id: string; title: string; body: string; time: string; read: boolean }>;
  heldSlots?: Array<{ slotId: string; sessionKey: string; expiresAt: number }>;
  qualityReviews?: Array<{ id: string; batchName?: string; plan: number; engagement: number; timing: number; createdAt: string }>;
  contactLogs?: Array<{ id: string; learnerId?: string; learnerName: string; actorName: string; note: string; timestamp: string }>;
  ptmBookings?: Array<{ id: string; familyId: string; learnerName: string; teacherName: string; slotLabel: string; rating: number | null; createdAt: string }>;
  deleteRequests?: Array<{ id: string; familyId: string; parentName: string; requestedAt: string; status: string }>;
}

export const FALLBACK_DB: LumoDatabase = {
  families: [
    {
      id: 'fam-shah',
      parentName: 'Priya Shah',
      email: 'priya@example.com',
      mobile: '+44 7700 900000',
      timezone: 'Europe/London',
      parentPin: '1234',
      channels: ['Email', 'WhatsApp'],
      referralCode: 'PRIYA-GLOW',
      referralsCount: 1,
      paymentMethodLabel: 'Visa ending 4242 · Apple Pay',
      consentRecorded: true,
    },
  ],
  learners: [
    {
      id: 'lrn-aarav',
      lumoId: '10482',
      familyId: 'fam-shah',
      firstName: 'Aarav',
      lastName: 'Shah',
      dob: '2018-03-12',
      age: 8,
      schoolYear: 'Year 3 (age 7-8)',
      gender: 'Prefer not to say',
      city: 'Leicester',
      country: 'United Kingdom',
      courses: ['mental-maths', 'english-eq'],
      mathsLevel: 3,
      englishLevel: 3,
      currentWeek: 4,
      currentDay: 3,
      unlockedDays: [1, 2, 3],
      completedDays: [1, 2],
      glowPoints: 1240,
      streak: 12,
      fireflies: 11,
      badges: ['Rule Master', 'Big Friends'],
      status: 'Active',
      feeStatus: 'Paid',
      validTo: '30/11/2026',
      source: 'Google ads',
      teacherId: 'stf-okafor',
      coordinatorId: 'stf-shah',
      counsellorId: 'stf-dan',
      batchId: 'bat-mm-l3-a',
      picturePassword: ['Moon', 'Owl', 'Moth'],
      buddy: { color: '#F5A623', wingStyle: 'Starlight', hat: 'None', glasses: 'None' },
      settings: {
        pace: 'Standard',
        reminderTime: '16:30',
        dyslexiaFont: false,
        soundEnabled: true,
        reduceMotion: false,
        showOnLeaderboards: true,
      },
      glowWheel: { selfAware: 4, calm: 4, motivation: 5, empathy: 4, social: 4, lastUpdated: 'Term 1' },
      flags: [],
      birthday: '2018-03-12',
    },
  ],
  staff: [
    {
      id: 'stf-okafor',
      name: 'Ms Okafor',
      role: 'Teacher',
      coursesApproved: ['Maths L1-6', 'English Y1-4'],
      qualifications: 'BSc Mathematics · Abacus instructor · PGCE',
      dbsValidTo: '03/2028',
      languages: 'English, Yoruba',
      rating: 4.8,
      twoFactorEnabled: true,
      classesThisMonth: 38,
      trialsThisMonth: 6,
      zoomHours: 41,
      rateSet: 'Standard',
      adjustmentLabel: '+ bonus',
      monthlyTotalGbp: 1480,
      availability: { Mon: ['16:00', '17:00'], Wed: ['17:00', '18:30'], Thu: ['17:00'], Sat: ['10:00', '11:00'] },
    },
  ],
  batches: [],
  sessions: [],
  attempts: [],
  submissions: [],
  reschedules: [],
  approvals: [],
  threads: [],
  leads: [],
  syllabus: [],
  contentLessons: [],
  generatorProfiles: [],
  themes: [{ scope: 'platform', targetLabel: 'Whole platform', themeId: 'default-glowwood', fromDate: '', toDate: '' }],
  policies: {
    trialLengthWeeks: 1,
    rescheduleNoticeHours: 24,
    reschedulesPerMonth: 2,
    parentSelfServiceReschedule: true,
    joinWindowMinutes: 10,
    gracePeriodDays: 7,
    refundApprovalLimitGbp: 100,
    groupSize: 6,
  },
  subscriptions: [],
  invoices: [],
  auditLog: [],
  notifications: [],
  heldSlots: [],
  qualityReviews: [],
  contactLogs: [],
  ptmBookings: [],
  deleteRequests: [],
};
