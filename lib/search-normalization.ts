const bengaliDigits = "০১২৩৪৫৬৭৮৯";

export function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\u200c\u200d]/g, "")
    .replace(/য়/g, "য়")
    .replace(/ড়/g, "ড়")
    .replace(/ঢ়/g, "ঢ়")
    .replace(/ইসরাইল/g, "ইসরায়েল")
    .replace(/ইসলামী/g, "ইসলাম")
    .replace(/ইসলামি/g, "ইসলাম")
    // Documented retrieval equivalents only; article prose remains unchanged.
    .replace(/টাঁকশাল/g, "টাকশাল")
    .replace(/কাওয়্যা/g, "কাউয়া")
    .replace(/বাঙ্গালী|বাঙ্গালি|বাঙালী/g, "বাঙালি")
    .replace(/চাকুরী|চাকুরি|চাকরী/g, "চাকরি")
    .replace(/দাবী/g, "দাবি")
    .replace(/বিদেশী/g, "বিদেশি")
    .replace(/খুশী/g, "খুশি")
    // Verified foreign-word spellings; never fold ণ to ন generally or alter names.
    .replace(/হুণ্ডি/g, "হুন্ডি")
    .replace(/আণ্ডার/g, "আন্ডার")
    .replace(/পাউণ্ড/g, "পাউন্ড")
    .replace(/গ্রাউণ্ড/g, "গ্রাউন্ড")
    .replace(/লণ্ডন/g, "লন্ডন")
    .replace(/প্রপাগাণ্ডা/g, "প্রপাগান্ডা")
    .replace(/ইণ্ডেন্টিং/g, "ইন্ডেন্টিং")
    .replace(/সুইজারল্যাণ্ড/g, "সুইজারল্যান্ড")
    .replace(/স্ট্যাণ্ড/g, "স্ট্যান্ড")
    .replace(/থাইল্যাণ্ড/g, "থাইল্যান্ড")
    .replace(/হণ্ডুরাস/g, "হন্ডুরাস")
    .replace(/[০-৯]/g, (digit) => String(bengaliDigits.indexOf(digit)))
    .replace(/[^\u0980-\u09FFA-Za-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function searchTokens(value: string) {
  return normalizeSearchText(value).split(/\s+/).filter(Boolean);
}
