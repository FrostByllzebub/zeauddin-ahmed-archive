import Desk from '../../components/desk';
import PrivateBackupTools from "../../components/private-backup-tools";
import SiteBrand from "../../components/site-brand";
import { AdminModerationDashboard } from "../../components/admin-moderation-dashboard";
import { EditorialRequestQueue } from "../../components/editorial-request-queue";
export default function AdminPage() {
  return (
    <main className="site-shell">
      <header className="site-header"><SiteBrand /></header><span id="main-content" tabIndex={-1} />
      <section className="memory-admin-page">
        <p className="eyebrow">সম্পাদকীয় কর্মক্ষেত্র</p>
        <h1>স্মৃতির পর্যালোচনা</h1>
        <p>
          অপেক্ষমাণ → পর্যালোচিত → প্রকাশিত। প্রতিটি সিদ্ধান্ত ব্যক্তিগত ইতিহাসে
          সংরক্ষিত থাকবে।
        </p>
        <nav className="room-controls" aria-label="সম্পাদকীয় বিভাগ"><a href="#desk22">লেখা</a><a href="#moderation">স্মৃতি</a><a href="#requests">অনুরোধ</a><a href="#recovery">ব্যাকআপ ও পুনরুদ্ধার</a></nav>
        <div id="desk22"><Desk/></div><div id="moderation"><AdminModerationDashboard /></div>
        <div id="requests"><EditorialRequestQueue /></div>
        <div id="recovery"><PrivateBackupTools /></div>
        <p><a href="/api/maintenance/vitals">গত ২৮ দিনের পাঠগত গতি ও স্থিতিশীলতার প্রতিবেদন</a></p>
      </section>
      <footer className="site-footer">
        <span>জিয়ার দৃষ্টিতে</span>
        <a href="/policies#memory-privacy">গোপনীয়তা ও প্রকাশের নীতি</a>
      </footer>
    </main>
  );
}
