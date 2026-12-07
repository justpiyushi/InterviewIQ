import { useAuth } from "../../auth/hooks/useAuth.js";
import DownloadedResumes from "../components/DownloadedResumes.jsx";
import LibraryPage from "../components/LibraryPage.jsx";

export default function DownloadsPage() {
  const { user } = useAuth();

  return (
    <LibraryPage title="Downloads">
      <DownloadedResumes key={user._id} accountId={user._id} />
    </LibraryPage>
  );
}
