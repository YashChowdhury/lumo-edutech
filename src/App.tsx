import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LumoProvider } from './context/LumoContext';
import { AppSwitcherBar } from './components/AppSwitcherBar';

// Auth
import { SignInPage } from './pages/auth/SignInPage';

// 1. Website
import { WebsiteLayout } from './pages/website/WebsiteLayout';
import { HomePage } from './pages/website/HomePage';
import { CourseSyllabusPage } from './pages/website/CourseSyllabusPage';
import { PlacementQuizPage } from './pages/website/PlacementQuizPage';
import { TrialBookingPage } from './pages/website/TrialBookingPage';

// 2. Lumo Learn (Child)
import { ProfilesPage } from './pages/learn/ProfilesPage';
import { LearnLayout } from './pages/learn/LearnLayout';
import { GlowwoodHomePage } from './pages/learn/GlowwoodHomePage';
import { MyWeekPage } from './pages/learn/MyWeekPage';
import { LessonPlayerPage } from './pages/learn/LessonPlayerPage';
import { PracticeAbacusPage } from './pages/learn/PracticeAbacusPage';
import { GamesFunTimePage } from './pages/learn/GamesFunTimePage';
import { LearnerCornerPage } from './pages/learn/LearnerCornerPages';

// 3. Lumo Learn (Parent Area)
import { ParentLayout } from './pages/parent/ParentLayout';
import { ParentDashboardPage } from './pages/parent/ParentDashboardPage';
import { ParentScheduleBillingSettingsPage } from './pages/parent/ParentScheduleBillingSettingsPage';
import { HomeworkApproachPage } from './pages/shared/HomeworkApproachPage';

// 4 & 5. Lumo Crew (Teachers & Coordinators)
import { CrewLayout } from './pages/crew/CrewLayout';
import { TeacherHomePage } from './pages/crew/TeacherHomePage';
import { TodayClassViewPage } from './pages/crew/TodayClassViewPage';
import { SupportCoordinatingPage, FindSlotPage } from './pages/crew/SupportCoordinatingPage';
import {
  LobbyPage,
  InSessionPanelPage,
  PostClassFeedbackPage,
} from './pages/crew/LiveSessionAndFeedbackPage';

// 6. Lumo HQ (Back Office)
import { HqLayout } from './pages/hq/HqLayout';
import { StudentsRegistrationPage } from './pages/hq/StudentsRegistrationPage';
import { ContentStudioPage } from './pages/hq/ContentStudioPage';
import { CrmLeadsPage } from './pages/hq/CrmLeadsPage';
import { FullSchedulePayrollPage, SettingsControlPage } from './pages/hq/SettingsControlPage';

export function App() {
  return (
    <LumoProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route path="/signin" element={<SignInPage />} />

          {/* 1. Website */}
          <Route element={<WebsiteLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/courses/:courseSlug" element={<CourseSyllabusPage />} />
            <Route path="/syllabus" element={<CourseSyllabusPage />} />
            <Route path="/online-abacus-classes-uk" element={<CourseSyllabusPage />} />
            <Route path="/placement" element={<PlacementQuizPage />} />
            <Route path="/trial" element={<TrialBookingPage />} />
          </Route>

          {/* 2. Lumo Learn (Child) */}
          <Route path="/learn/profiles" element={<ProfilesPage />} />
          <Route path="/learn" element={<LearnLayout />}>
            <Route index element={<Navigate to="/learn/home" replace />} />
            <Route path="home" element={<GlowwoodHomePage />} />
            <Route path="week" element={<MyWeekPage />} />
            <Route path="lesson/:lessonId" element={<LessonPlayerPage />} />
            <Route path="practice/:setId" element={<PracticeAbacusPage />} />
            <Route path="play/:gameId" element={<GamesFunTimePage />} />
            <Route path="reports" element={<LearnerCornerPage defaultFocus="reports" />} />
            <Route path="classes" element={<LearnerCornerPage defaultFocus="classes" />} />
            <Route path="rewards" element={<LearnerCornerPage defaultFocus="rewards" />} />
            <Route path="syllabus" element={<LearnerCornerPage defaultFocus="syllabus" />} />
            <Route path="help" element={<LearnerCornerPage defaultFocus="help" />} />
          </Route>

          {/* 3. Lumo Learn (Parent Area) */}
          <Route path="/parent" element={<ParentLayout />}>
            <Route index element={<ParentDashboardPage />} />
            <Route path="reports" element={<ParentDashboardPage />} />
            <Route path="messages" element={<ParentDashboardPage />} />
            <Route path="schedule" element={<ParentScheduleBillingSettingsPage section="schedule" />} />
            <Route path="billing" element={<ParentScheduleBillingSettingsPage section="billing" />} />
            <Route path="settings" element={<ParentScheduleBillingSettingsPage section="settings" />} />
            <Route path="homework/:week" element={<HomeworkApproachPage viewMode="parent" />} />
          </Route>

          {/* 4 & 5. Lumo Crew */}
          <Route path="/crew" element={<CrewLayout />}>
            <Route index element={<TeacherHomePage />} />
            <Route path="today" element={<TodayClassViewPage />} />
            <Route path="support" element={<SupportCoordinatingPage />} />
            <Route path="reschedule/find" element={<FindSlotPage />} />
            <Route path="lobby" element={<LobbyPage />} />
            <Route path="sessions/:id" element={<InSessionPanelPage />} />
            <Route path="sessions/:id/feedback" element={<PostClassFeedbackPage />} />
            <Route path="learners/:id/homework/:week" element={<HomeworkApproachPage viewMode="staff" />} />
          </Route>

          {/* 6. Lumo HQ */}
          <Route path="/hq" element={<HqLayout />}>
            <Route index element={<Navigate to="/hq/students" replace />} />
            <Route path="students" element={<StudentsRegistrationPage />} />
            <Route path="batches" element={<StudentsRegistrationPage />} />
            <Route path="content" element={<ContentStudioPage />} />
            <Route path="crm" element={<CrmLeadsPage />} />
            <Route path="schedule" element={<FullSchedulePayrollPage />} />
            <Route path="settings" element={<SettingsControlPage />} />
            <Route path="themes" element={<SettingsControlPage />} />
            <Route path="billing" element={<SettingsControlPage />} />
            <Route path="users" element={<SettingsControlPage />} />
            <Route path="policies" element={<SettingsControlPage />} />
            <Route path="audit" element={<SettingsControlPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <AppSwitcherBar />
      </BrowserRouter>
    </LumoProvider>
  );
}

export default App;
