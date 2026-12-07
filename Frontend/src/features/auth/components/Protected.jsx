import { Navigate } from "react-router";
import Status from "../../../components/Status.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function Protected({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <main className="centered-status"><Status>Opening your workspace…</Status></main>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}
