// Never send staging submissions, editor actions or photos to production.
export const memoryApi = () => "";
export const memoryStatus: Record<string, string> = {
  pending: "অপেক্ষমাণ",
  reviewed: "পর্যালোচিত",
  published: "প্রকাশিত",
  rejected: "প্রকাশের জন্য নির্বাচিত হয়নি",
  withdrawn: "প্রত্যাহৃত",
};
