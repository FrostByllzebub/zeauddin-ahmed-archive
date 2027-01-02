// Inspect the full paragraph before ranking. A short excerpt can otherwise
// end immediately before the author rejects a claim or names its speaker.
const qualification = /^(?:কথাটি|দাবিটি|বক্তব্যটি|এ কথা|এই কথা)[^।?!]{0,70}(?:আমার নয়|অবাস্তব|উদ্ভট|সন্দেহ)/u;
const challenge = /^কিন্তু [^।?!]{0,60}(?:কই|কোথায়)\?/u;

// Keep short sentences and original whitespace, including a closing quote
// before the next sentence's correction or denial.
export function evidenceLines(paragraph:string){
  return paragraph.split(/(?<=[।!?][”’"]?)(?=\s)/u);
}

export function evidenceSpans(paragraph:string):string[] {
  if (!/কথা|দাবিটি|বক্তব্যটি|কিন্তু/u.test(paragraph)) return [paragraph];
  const lines = evidenceLines(paragraph);
  const excluded = new Set<number>();
  lines.forEach((line, index) => {
    const normalized = line.trim().normalize();
    const distance = challenge.test(normalized) ? 3 : qualification.test(normalized) ? 1 : 0;
    if (!distance) return;
    for (let i = Math.max(0, index - distance); i <= index; i++) excluded.add(i);
  });
  if (!excluded.size) return [paragraph];
  // Never join sentences separated by excluded material.
  const spans:string[] = [];
  let start = 0;
  for (let i = 0; i <= lines.length; i++) {
    if (i !== lines.length && !excluded.has(i)) continue;
    if (i > start) spans.push(lines.slice(start, i).join('').trim());
    start = i + 1;
  }
  return spans;
}
