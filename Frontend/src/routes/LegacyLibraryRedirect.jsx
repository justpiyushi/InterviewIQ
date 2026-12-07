import { Navigate, useLocation } from "react-router";

export default function LegacyLibraryRedirect() {
  const { hash } = useLocation();
  return <Navigate to={hash === "#downloaded-resumes" ? "/downloads" : "/saved-plans"} replace />;
}
