import {PageSchema} from "../../components/schema19";
import { pageMetadata } from "../../lib/site-pages";
export const metadata = pageMetadata("/archive");
export default function PageLayout({ children }: { children: React.ReactNode }) { return <><PageSchema route="/archive"/>{children}</>; }
