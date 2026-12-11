// Editorial selections: membership is explicit, never inferred from an isolated keyword.
export const topicSelections = {
 'সমাজ': ['2022-01-22-amader-jibon-amader-shontan','2022-09-01-cha-shromikder-jibonman','2023-12-16-transgender-o-shomajer-drishtibhongi'],
 'অর্থনীতি': ['2019-01-01-amader-tankshal','2024-06-01-durbal-banker-sadgoti-dorkar','2023-06-01-banking-khater-khelapi-rin'],
 'রাজনীতি': ['2025-02-16-votadhikar-punoruddharer-shongskar','2023-01-21-nirbachon-komishoner-bishshoyjoggyota','2020-02-09-ami-bhot-diyechhi'],
 'আন্তর্জাতিক': ['2023-10-02-juktorashtrer-visa-nitir-proyog-porjalochona','2024-02-24-pakistane-nirdharito-foler-nirbachon','2017-06-30-bishshayon-o-visa-protha'],
 'সংস্কৃতি': ['2022-02-26-muktijuddhe-shesob-songit-shubharthi','2018-04-29-prbhman-sngskriti-dbitiy-prb','2018-04-22-prbahman-sngskriti-prthm-prb'],
 'স্মৃতিচারণ': ['2020-06-28-allah-malik-kajemi'],
} satisfies Record<string,string[]>;
export const topicNames=Object.keys(topicSelections) as (keyof typeof topicSelections)[];
export function topicSlugs(topic:string):string[] { return topicNames.includes(topic as keyof typeof topicSelections)?topicSelections[topic as keyof typeof topicSelections]:[]; }
export const startingSlugs=topicNames.map(topic=>topicSelections[topic][0]);
