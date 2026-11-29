import { OpenWorkspacePage } from './features/session/OpenWorkspacePage';
import { TeacherClassesPage } from './features/classes/TeacherClassesPage';
import { TeacherClassPage } from './features/classes/TeacherClassPage';
import { RecoveryPage } from './features/recovery/RecoveryPage';
import { ProfilePage } from './features/registration/ProfilePage';
import { RegistrationPage } from './features/registration/RegistrationPage';
import { SignInPage } from './features/session/SignInPage';
import { StudentClassesPage } from './features/classes/StudentClassesPage';
import { StudentClassPage } from './features/classes/StudentClassPage';

export function App() {
  const path = window.location.pathname;
  const teacherClass = /^\/teacher\/classes\/([a-z0-9-]+)$/i.exec(path);
  if (teacherClass) return <TeacherClassPage classId={teacherClass[1]} />;
  const studentClass = /^\/student\/classes\/([a-z0-9-]+)$/i.exec(path);
  if (studentClass) return <StudentClassPage classId={studentClass[1]} />;
  switch (path) {
    case '/profile': return <OpenWorkspacePage />;
    case '/profile/edit': return <ProfilePage />;
    case '/verify-email': return <RecoveryPage mode="verify" />;
    case '/forgot-password': return <RecoveryPage mode="forgot" />;
    case '/reset-password': return <RecoveryPage mode="reset" />;
    case '/register': return <RegistrationPage />;
    case '/teacher/classes': return <TeacherClassesPage />;
    case '/student/classes': return <StudentClassesPage />;
    default: return <SignInPage />;
  }
}