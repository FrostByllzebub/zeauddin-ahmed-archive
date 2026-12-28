import { normalizeSearchText as norm } from './search-normalization';

// Explicit phonetic families avoid changing arbitrary proper names or quoted text.
const families=`ব্যাংক|bank|byank|baenk|byangk|ব্যাঙ্ক
রেমিট্যান্স|remittance|remitance|remitans|রেমিটেন্স
শুল্ক|shulko|shulk|sulko|tariff
দরপত্র|dorpotro|dorpottro|tender
মূল্যস্ফীতি|inflation|mullyosfiti|mullo sfity
খেলাপি ঋণ|khelapi loan|khelapi rrin|খেলাপী ঋণ
বাংলাদেশ ব্যাংক|bangladesh bank|banglades bank|bangladesh byank
খেলাপি ঋণ|khelapi rin|khelapi riin|khelapi reen
মূল্যস্ফীতি|mullosfiti|mullo sphiti|mulyosfiti
অবমূল্যায়ন|obomullayon|obomulyayon|devaluation
দুর্নীতি|durniti|durneeti|durnity
মুক্তিযুদ্ধ|muktijuddho|muktijuddo|muktijuddha
নির্বাচন|nirbachon|nirbachan|nirbacon
অর্থনীতি|orthoniti|arthaniti|orthoneeti
রাজনীতি|rajniti|rajneeti|raj niti
গণতন্ত্র|gonotontro|ganatantra|gonotontra
ইতিহাস|itihash|itihas|itihaas
সমাজ|shomaj|somaj|samaj
ধর্ম|dhormo|dharma|dharmo
শিক্ষা|shikkha|shiksha|sikkha
রোহিঙ্গা|rohingya|rohinga|rohingga
বাংলাদেশ|bangladesh|banglades|bangla desh
ভারত|bharot|bharat|varot
পাকিস্তান|pakistan|pakisthan|pakistaan
ইসরায়েল|israel|israil|israyel
ফিলিস্তিন|filistin|palestine|filisteen
আমেরিকা|america|amerika|amerikaa
যুক্তরাষ্ট্র|juktorashtro|juktorastro|juktoraashtro
চীন|chin|cheen|china
টাকা|taka|taaka
মুদ্রা|mudra|mudraa|mudro
বাজেট|bajet|budget|baajet
স্বাধীনতা|shadhinota|swadhinata|sadhinota
সংবিধান|songbidhan|shongbidhan|sangbidhan
রাষ্ট্র|rashtro|rastro|rashtra
সরকার|sorkar|sarkar|shorkar
যুদ্ধ|juddho
ইসলাম|islam|islaam
আইএমএফ|imf|i m f|aiemef
ঋণ|rin|reen|riin
হুন্ডি|hundi|hoondi|hundee
বাজার|bazar|bajar|bazaar
দাম|dam|daam
করোনা|corona|korona|coronavirus
ইরান|iran|iraan
গাজা|gaza|gaja
নোট|note|bank note|banknote|ব্যাংক note
ট্রাম্প|trump|tramp
মুসলিম|muslim|musalim|moslim
মুক্তিযোদ্ধা|muktijoddha|muktijodha|muktijoddhaa
খেলাপি|khelapi|khelapy|khelapee
ডলার|dollar|dolar
ঢাকা|dhaka|dacca|dhaaka
পুলিশ|police|pulish|pulis
বিচার|bichar|bicar|bichaar
মূল্যস্ফীতি|মুল্যস্ফীতি|মুল্যস্ফিতি
ব্যাংক|ব্যংক|ব্যাঙ্ক
মুক্তিযুদ্ধ|মুক্তিযূদ্ধ
অবমূল্যায়ন|টাকার দাম কমে যাওয়া
দুর্নীতি|দুর্নিতি|দূর্নীতি
ব্যাংক দুর্নীতি|ব্যাংক দুর্নিতি|bank durniti|byank দুর্নীতি
রিজার্ভ|rijarv|reserve|রিজার্ব
ব্যাংকিং|banking|byanking
সুদ|shud
খেলাপি|খেলাপী
বঙ্গবন্ধু|bangabandhu|bongobondhu
আওয়ামী লীগ|awami league|awami lig
জিয়াউদ্দীন আহমেদ|zeauddin ahmed|ziauddin ahmed|জিয়াউদ্দিন আহমেদ
শেখ হাসিনা|sheikh hasina|shekh hasina
মুহাম্মদ ইউনূস|muhammad yunus|mohammad yunus
ডোনাল্ড ট্রাম্প|donald trump|donald ট্রাম্প
বেগম রোকেয়া|begum rokeya
খালেদা জিয়া|khaleda zia
জাতিসংঘ|jatisongho|jatisangha
মানবাধিকার|manobadhikar|manobodhikar
বৈদেশিক মুদ্রা|boideshik mudra|foreign currency|boideshik মুদ্রা
মুদ্রানীতি|mudraniti|mudraneeti|monetary policy
মূল্যস্ফীতি|mullosfity|mullo sfiti|mullosphiti
প্রবাসী|probashi|probasi
কৃষি|krishi|krisi
দ্রব্যমূল্য|drobbomullo|drabbomulya
স্বাস্থ্য|shastho|shasthyo
সামাজিক|samajik|shamajik`;
const dictionary=new Map<string,string>();
for(const line of families.split('\n')){
 const [bn,...variants]=line.split('|');
 for(const variant of variants) dictionary.set(norm(variant),bn);
}
export function expandWords(text:string){
 if(/["“”]|(^|\s)-/.test(text))return text;
 const chunks=text.trim().split(/\s+/);
 const out:string[]=[];
 for(let i=0;i<chunks.length;){
  let size=Math.min(4,chunks.length-i);
  let replacement:string|undefined;
  for(;size>0;size--){
   replacement=dictionary.get(norm(chunks.slice(i,i+size).join(' ')));
   if(replacement)break;
  }
  out.push(replacement??chunks[i]);
  i+=size||1;
 }
 return out.join(' ');
}
