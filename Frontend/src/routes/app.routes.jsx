import { createBrowserRouter } from "react-router";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import Protected from "../features/auth/components/Protected";
import Home from "../features/interview/pages/Home";
import Interview from "../features/interview/pages/Interview";
import PracticePage from "../features/interview/pages/PracticePage";
import SavedPlansPage from "../features/interview/pages/SavedPlansPage";
import DownloadsPage from "../features/interview/pages/DownloadsPage";
import ResumePreviewPage from "../features/interview/pages/ResumePreviewPage";
import ResumeMatchPage from "../features/interview/pages/ResumeMatchPage";
import LegacyLibraryRedirect from "./LegacyLibraryRedirect.jsx";
import NotFound from "./NotFound.jsx";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/",
    element: (
      <Protected>
        <Home />
      </Protected>
    ),
  },
  {
    path: "/library",
    element: <LegacyLibraryRedirect />,
  },
  {
    path: "/saved-plans",
    element: <Protected><SavedPlansPage /></Protected>,
  },
  {
    path: "/downloads",
    element: <Protected><DownloadsPage /></Protected>,
  },
  {
    path: "/downloads/:downloadId",
    element: <Protected><ResumePreviewPage /></Protected>,
  },
  {
    path: "/downloads/account/:downloadId",
    element: <Protected><ResumePreviewPage accountSaved /></Protected>,
  },
  {
    path: "/interview/:interviewId",
    element: <Protected><Interview/></Protected>,
  },
  {
    path: "/interview/:interviewId/practice",
    element: <Protected><PracticePage /></Protected>,
  },
  {
    path: "/interview/:interviewId/resume-match",
    element: <Protected><ResumeMatchPage /></Protected>,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
