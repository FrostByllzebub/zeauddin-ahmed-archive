import {SiteMenu} from "./site-menu";
import DaySwitch from "./day-switch";
import NativeImage from "./native-image";
import Link from "./safe-link";

/** Shared wordmark keeps the identity consistent across public and editorial pages. */
export default function SiteBrand() {
  return <><Link className="brand" href="/" aria-label="জিয়ার দৃষ্টিতে — সমাজ, সময় ও মানুষের কথা — হোম">
    <NativeImage className="brand-pen" src="/brand-pen.svg" width="48" height="48" alt="" aria-hidden="true" />
    <span><strong>জিয়ার দৃষ্টিতে</strong><small>সমাজ, সময় ও মানুষের কথা</small></span>
  </Link>
  <nav aria-label="প্রধান নেভিগেশন">
    <Link href="/archive">আর্কাইভ</Link>
    <Link href="/explore">সংকলন</Link>
    <Link href="/library">পাঠাগার</Link>
    <Link href="/memories">স্মৃতির খাতা</Link>
    <Link href="/about">লেখক পরিচিতি</Link>
    <SiteMenu/>
  </nav>
  <DaySwitch /></>;
}
