import { createBrowserRouter } from "react-router-dom";

import LandingPage from "../features/landing/LandingPage";
import AboutPage from "../features/landing/pages/AboutPage";
import FAQPage from "../features/landing/pages/FAQPage";

import LoginPage from "../features/authentication/login/LoginPage";

import ForgotPasswordPage from "../features/authentication/recovery/ForgotPasswordPage";
import VerifyOtpPage from "../features/authentication/recovery/VerifyOtpPage";
import ResetPasswordPage from "../features/authentication/recovery/ResetPasswordPage";

import RegisterPhonePage from "../features/authentication/register/RegisterPhonePage";
import RegisterOtpPage from "../features/authentication/register/RegisterOtpPage";
import RegisterDetailsPage from "../features/authentication/register/RegisterDetailsPage";

import { RegistrationProvider } from "../features/authentication/register/components/RegistrationProvider";
import { PasswordRecoveryProvider } from "../features/authentication/recovery/components/PasswordRecoveryProvider";

import { ProtectedRoute } from "./ProtectedRoute";
import { SidebarLayout } from "./layout/SidebarLayout";
import GardenPage from "../features/garden/GardenPage";
import GroupDetailsPage from "../features/groups/GroupDetailsPage";
import { myHabitsRoute } from "../features/habits/routes";
import { createGroupRoute } from "../features/create-group/routes";
import { GroupsPage } from "../features/groups/GroupsPage";
import { reportsRoute } from "../features/reports/routes";

export const router = createBrowserRouter([
  // Public Landing Pages
  { path: "/", element: <LandingPage /> },
  { path: "/about", element: <AboutPage /> },
  { path: "/faq", element: <FAQPage /> },

  // Authentication
  { path: "/login", element: <LoginPage /> },

  {
    element: <RegistrationProvider />,
    children: [
      { path: "/register", element: <RegisterPhonePage /> },
      { path: "/register/verify-code", element: <RegisterOtpPage /> },
      { path: "/register/details", element: <RegisterDetailsPage /> },
    ],
  },

  // Password Recovery
  {
    element: <PasswordRecoveryProvider />,
    children: [
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/verify-reset-code", element: <VerifyOtpPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
    ],
  },
  // Main Features with Sidebar
  {
    element: (
      <ProtectedRoute>
        <SidebarLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/garden", element: <GardenPage /> },
      { path: "/groups", element: <GroupsPage /> },
      { path: "/groups/:groupId", element: <GroupDetailsPage /> },
      // My Habits
      myHabitsRoute,
      createGroupRoute,
      reportsRoute,
    ],
  },
]);
