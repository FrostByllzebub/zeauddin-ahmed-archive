import { getPrimaryPrintEdition, getRepublications } from "../lib/publication-history";

export default function ArticlePublicationHistory({ slug }: { slug: string }) {
  const print = getPrimaryPrintEdition(slug);
  return <>
    {print && <aside className="content-card" aria-label="মুদ্রিত সংস্করণের তথ্য"><p>
      {print.publication} পত্রিকার মুদ্রিত সংস্করণে প্রকাশিত হয়েছে <time dateTime={print.publishedAt}>{print.publishedDateLabel}</time> তারিখে।
    </p></aside>}
    {getRepublications(slug).map(edition => <aside
    key={`${edition.publication}-${edition.publishedAt}-${edition.title}`}
    className="content-card" aria-label="পুনঃপ্রকাশ সম্পর্কিত তথ্য">
    {edition.evidenceStatus === "author_announcement" ? <p>
      এই লেখাটি <time dateTime={edition.publishedAt}>{edition.publishedDateLabel}</time> তারিখে {edition.publication} পত্রিকাতেও প্রকাশিত হয়েছে।
    </p> : <>
    <p>
      {edition.relationship === "revised_english" ? "এই লেখার সঙ্গে সম্পর্কিত একটি পরিমার্জিত ইংরেজি সংস্করণ " : "একই লেখাটি "}
      <time dateTime={edition.publishedAt}>{edition.publishedDateLabel}</time> তারিখে {edition.publication}-এ {edition.originalUrl
        ? <a href={edition.originalUrl} lang={edition.relationship === "revised_english" ? "en" : undefined} target="_blank" rel="noreferrer noopener">“{edition.title}”</a>
        : <>“{edition.title}”</>} শিরোনামে প্রকাশিত হয়েছে।</p>
    {edition.note && <p>{edition.note}</p>}
    {edition.evidenceUrl && <p><a href={edition.evidenceUrl} target="_blank" rel="noreferrer noopener">লেখকের প্রকাশ-ঘোষণা</a></p>}
    </>}
  </aside>)}
  </>;
}
