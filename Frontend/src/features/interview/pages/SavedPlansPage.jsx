import { Link } from "react-router";
import LibraryPage from "../components/LibraryPage.jsx";
import SavedPlans from "../components/SavedPlans.jsx";
import { useInterview } from "../hooks/useInterview.js";

export default function SavedPlansPage() {
  const plans = useInterview();

  return (
    <LibraryPage title="Saved plans" action={<Link to="/" className="button button--primary">Create an interview plan</Link>}>
      <SavedPlans {...plans} />
    </LibraryPage>
  );
}
