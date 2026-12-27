// src/components/pregnancy/FoodSafetyGuideCard.jsx
// ==================================================
// 🥗 গর্ভাবস্থায় “কী খাবেন / কী খাবেন না” — ইনস্ট্যান্ট সার্চ গাইড (১০০% অফলাইন সাপোর্ট)
// ==================================================
import { useState, useMemo } from 'react';
import { Search, CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react';

const FOOD_SAFETY_ITEMS = [
  {
    id: 'pineapple',
    name: 'আনারস',
    keywords: 'pineapple anarosh ফল fruit',
    status: 'caution',
    trimester: 'প্রথম ৩ মাস এড়িয়ে চলুন',
    summary: 'প্রথম তিন মাসে আনারস না খাওয়াই ভালো; পরের দিকে অল্প পরিমাণে খাওয়া যায়।',
    detail: 'আনারসে ব্রোমেলাইন থাকে, যা অতিরিক্ত খেলে গর্ভের শুরুতে জরায়ুর সংকোচন বাড়াতে পারে। সাধারণ ১–২ টুকরো পাকা আনারস দ্বিতীয়/তৃতীয় ত্রৈমাসিকে সাধারণত নিরাপদ।',
  },
  {
    id: 'raw-papaya',
    name: 'কাঁচা পেঁপে',
    keywords: 'raw papaya kacha pepe সবজি',
    status: 'avoid',
    trimester: 'পুরো গর্ভাবস্থায় এড়িয়ে চলুন',
    summary: 'কাঁচা বা আধা-পাকা পেঁপে গর্ভাবস্থায় সম্পূর্ণ এড়িয়ে চলুন।',
    detail: 'কাঁচা পেঁপের কষে ল্যাটেক্স ও প্যাপেইন থাকে যা জরায়ুর সংকোচন ঘটিয়ে গর্ভপাত বা প্রিম্যাচিউর ব্যথার ঝুঁকি বাড়াতে পারে।',
  },
  {
    id: 'ripe-papaya',
    name: 'পাকা পেঁপে',
    keywords: 'ripe papaya paka pepe ফল',
    status: 'safe',
    trimester: 'পরিমিত নিরাপদ',
    summary: 'ভালোভাবে পাকা পেঁপে পরিমিত পরিমাণে নিরাপদ ও কোষ্ঠকাঠিন্য কমায়।',
    detail: 'সম্পূর্ণ পাকা ও নরম পেঁপেতে ল্যাটেক্স থাকে না এবং এতে ভিটামিন সি ও ফাইবার থাকে। তবে আধা-পাকা অংশ বাদ দিয়ে খাবেন।',
  },
  {
    id: 'coconut-water',
    name: 'ডাবের পানি',
    keywords: 'coconut water dab পানি পানীয়',
    status: 'safe',
    trimester: 'সব মাসে নিরাপদ',
    summary: 'গর্ভাবস্থায় পানিশূন্যতা ও বমি ভাব কমাতে দারুণ উপকারী।',
    detail: 'প্রাকৃতিক ইলেকট্রোলাইট ও পটাশিয়াম থাকায় ক্লান্তি, বুক জ্বালাপোড়া ও ইউরিন ইনফেকশন প্রতিরোধে সাহায্য করে।',
  },
  {
    id: 'dates',
    name: 'খেজুর',
    keywords: 'dates khejur ফল আয়রন',
    status: 'safe',
    trimester: 'বিশেষত শেষ মাসে উপকারী',
    summary: 'আয়রন ও ফাইবারে ভরপুর; ডায়াবেটিস না থাকলে প্রতিদিন ২–৩টি খাওয়া নিরাপদ।',
    detail: 'রক্তশূন্যতা ও কোষ্ঠকাঠিন্য কমাতে সাহায্য করে। গর্ভকালীন ডায়াবেটিস (GDM) থাকলে ডাক্তারের পরামর্শে পরিমাণ ঠিক করুন।',
  },
  {
    id: 'coffee-tea',
    name: 'কফি ও অতিরিক্ত চা',
    keywords: 'coffee tea cha caffeine ক্যাফেইন পানীয়',
    status: 'caution',
    trimester: 'দিনে সর্বোচ্চ ১ কাপ',
    summary: 'দিনে ২০০ মিগ্রা-এর বেশি ক্যাফেইন নয় (সর্বোচ্চ ১ কাপ হালকা চা/কফি)।',
    detail: 'অতিরিক্ত ক্যাফেইন শিশুর ওজন কম হওয়া ও ঘুমের সমস্যা করতে পারে। আয়রন ট্যাবলেট খাওয়ার ১ ঘণ্টার মধ্যে চা/কফি খাবেন না।',
  },
  {
    id: 'kalojira',
    name: 'কালোজিরা',
    keywords: 'black seed kalojira মশলা ভর্তা',
    status: 'caution',
    trimester: 'অল্প মশলা হিসেবে নিরাপদ',
    summary: 'রান্নায় সামান্য মশলা হিসেবে নিরাপদ, তবে অতিরিক্ত বা কালোজিরার তেল এড়িয়ে চলুন।',
    detail: 'বেশি পরিমাণে কালোজিরা বা এর তেল জরায়ুর সংকোচন বাড়াতে পারে। গর্ভাবস্থায় ওষুধ হিসেবে না খাওয়াই উত্তম।',
  },
  {
    id: 'raw-mango',
    name: 'কাঁচা আম ও টক আচার',
    keywords: 'raw mango kacha am achar টক',
    status: 'caution',
    trimester: 'অল্প পরিমাণে',
    summary: 'বমি ভাব কমাতে অল্প কাঁচা আম নিরাপদ, তবে বেশি লবণাক্ত বাজারের আচার এড়িয়ে চলুন।',
    detail: 'অতিরিক্ত লবণ ও তেল-মশলার আচার ব্লাড প্রেশার, পা ফোলা ও গ্যাস্ট্রিক বাড়াতে পারে। ঘরোয়া কম লবণের আচার অল্প খেতে পারেন।',
  },
  {
    id: 'egg',
    name: 'ভালোভাবে সিদ্ধ ডিম',
    keywords: 'egg dim প্রোটিন protein',
    status: 'safe',
    trimester: 'প্রতিদিন ১–২টি নিরাপদ',
    summary: 'শিশুর মস্তিষ্ক ও শারীরিক গঠনের জন্য প্রতিদিন ১–২টি পূর্ণ-সিদ্ধ ডিম অত্যন্ত উপকারী।',
    detail: 'ডিমে উচ্চমানের প্রোটিন ও কোলিন থাকে। তবে হাফ-বয়েল বা কাঁচা কুসুম কখনোই খাবেন না (সালমোনেলা সংক্রমণের ঝুঁকি থাকে)।',
  },
  {
    id: 'milk-pasteurized',
    name: 'ভালোভাবে ফোটানো দুধ ও টক দই',
    keywords: 'milk dudh doi yogurt ক্যালসিয়াম',
    status: 'safe',
    trimester: 'প্রতিদিন নিরাপদ',
    summary: 'শিশুর হাড় ও দাঁতের গঠনে ক্যালসিয়ামের সেরা উৎস।',
    detail: 'অবশ্যই ভালোভাবে ফোটানো বা পাস্তুরিত দুধ পান করুন। কাঁচা বা না ফোটানো দুধ ও দুগ্ধজাত খাবার লিস্টেরিয়া সংক্রমণের ঝুঁকি তৈরি করে।',
  },
  {
    id: 'liver',
    name: 'গরু/খাসির কলিজা',
    keywords: 'liver kolija মাংস meat',
    status: 'caution',
    trimester: 'প্রথম ৩ মাস এড়িয়ে চলুন',
    summary: 'প্রথম ৩ মাসে কলিজা না খাওয়াই ভালো; পরে মাসে ১–২ বার অল্প খাওয়া যায়।',
    detail: 'কলিজায় অতিরিক্ত ভিটামিন-এ (রেটিনল) থাকে, যা প্রথম ত্রৈমাসিকে অতিরিক্ত গ্রহণ করলে শিশুর গঠনে ক্ষতি করতে পারে।',
  },
  {
    id: 'small-fish',
    name: 'দেশি ছোট মাছ ও ইলিশ/রুই',
    keywords: 'fish mach ilish rui mola ছোট মাছ',
    status: 'safe',
    trimester: 'সপ্তাহে ৩–৪ দিন নিরাপদ',
    summary: 'মলা, ঢেলা, কাচকি, রুই, কাতলা ও ইলিশ মাছ ওমেগা-৩ ও ক্যালসিয়ামের দারুণ উৎস।',
    detail: 'ভালোভাবে রান্না করা দেশি মাছ শিশুর চোখ ও মস্তিষ্কের বিকাশে সাহায্য করে। বড় সামুদ্রিক মাছ (যেমন: হাঙর, কিং ম্যাকেরেল) এড়িয়ে চলুন।',
  },
  {
    id: 'prawn',
    name: 'চিংড়ি মাছ',
    keywords: 'prawn shrimp chingri মাছ',
    status: 'caution',
    trimester: 'এলার্জি না থাকলে নিরাপদ',
    summary: 'ভালোভাবে রান্না করা চিংড়ি নিরাপদ, তবে এলার্জি থাকলে এড়িয়ে চলুন।',
    detail: 'চিংড়িতে প্রোটিন থাকে, তবে আগে থেকে চিংড়িতে চুলকানি বা এলার্জি থাকলে গর্ভাবস্থায় না খাওয়াই ভালো।',
  },
  {
    id: 'shutki',
    name: 'শুটকি মাছ',
    keywords: 'dried fish shutki ভর্তা',
    status: 'caution',
    trimester: 'খুব কম ও ভালোভাবে রান্না করে',
    summary: 'রাসায়নিকযুক্ত বাজারের শুটকি এড়িয়ে চলুন; কেমিক্যালমুক্ত শুটকি অল্প খাওয়া যায়।',
    detail: 'অনেক শুটকিতে অতিরিক্ত লবণ ও কীটনাশক থাকে। ভালোভাবে গরম পানিতে ধুয়ে পূর্ণ রান্না করে অল্প পরিমাণে খাবেন।',
  },
  {
    id: 'street-food',
    name: 'রাস্তার ফুচকা, চটপটি ও কাটা ফল',
    keywords: 'fuchka chotpoti street food ফাস্ট ফুড',
    status: 'avoid',
    trimester: 'পুরো গর্ভাবস্থায় এড়িয়ে চলুন',
    summary: 'ডায়রিয়া, টাইফয়েড ও ফুড পয়জনিং-এর ঝুঁকি থাকায় বাইরের খোলা খাবার এড়িয়ে চলুন।',
    detail: 'খেতে ইচ্ছে করলে পরিষ্কার পানিতে ও স্বাস্থ্যকর উপায়ে বাসায় বানিয়ে ফুচকা বা চটপটি খেতে পারেন।',
  },
  {
    id: 'soft-drinks',
    name: 'কোমল পানীয় ও এনার্জি ড্রিংক',
    keywords: 'coke pepsi soda soft drink energy drink কোক',
    status: 'avoid',
    trimester: 'পুরো গর্ভাবস্থায় এড়িয়ে চলুন',
    summary: 'অতিরিক্ত চিনি, ক্যাফেইন ও গ্যাস থাকায় এগুলো গর্ভবতী মায়ের জন্য ক্ষতিকর।',
    detail: 'এগুলো গর্ভকালীন ডায়াবেটিস, গ্যাস্ট্রিক ও ওজন বাড়ার ঝুঁকি তৈরি করে। এর বদলে ডাবের পানি, লেবু পানি বা ঘরোয়া ফলের জুস পান করুন।',
  },
  {
    id: 'banana',
    name: 'পাকা কলা',
    keywords: 'banana kola ফল fruit',
    status: 'safe',
    trimester: 'প্রতিদিন নিরাপদ',
    summary: 'সকালের বমি ভাব, পায়ে টান ধরা (cramp) ও কোষ্ঠকাঠিন্য কমাতে উপকারী।',
    detail: 'পাকা কলায় পটাশিয়াম, ভিটামিন বি-৬ এবং তাৎক্ষণিক শক্তি পাওয়া যায়।',
  },
  {
    id: 'pomegranate',
    name: 'বেদানা / ডালিম',
    keywords: 'pomegranate bedana dalim ফল',
    status: 'safe',
    trimester: 'সব মাসে নিরাপদ',
    summary: 'রক্তে হিমোগ্লোবিন বাড়াতে ও অ্যান্টিঅক্সিডেন্টের জন্য চমৎকার ফল।',
    detail: 'আয়রন শোষণ বাড়াতে ও মায়ের ক্লান্তি দূর করতে সাহায্য করে।',
  },
  {
    id: 'watermelon',
    name: 'তরমুজ',
    keywords: 'watermelon tormuj ফল',
    status: 'safe',
    trimester: 'সব মাসে নিরাপদ',
    summary: 'গরমে শরীর ঠান্ডা রাখে, পানিশূন্যতা ও বুক জ্বালাপোড়া কমায়।',
    detail: 'তাজা কাটা তরমুজ খান; দীর্ঘক্ষণ বাইরে খোলা রাখা কাটা তরমুজ খাবেন না।',
  },
  {
    id: 'spinach',
    name: 'পালং শাক, লাল শাক ও কচু শাক',
    keywords: 'spinach palong lal shak শাক সবজি আয়রন',
    status: 'safe',
    trimester: 'প্রতিদিন নিরাপদ',
    summary: 'ফলিক অ্যাসিড, আয়রন ও ফাইবারের অন্যতম সেরা উৎস।',
    detail: 'শিশুর স্নায়ুতন্ত্রের গঠনে ও মায়ের রক্তস্বল্পতা প্রতিরোধে সাহায্য করে। ভালোভাবে ধুয়ে রান্না করে খান।',
  },
  {
    id: 'honey',
    name: 'খাঁটি মধু',
    keywords: 'honey modhu',
    status: 'safe',
    trimester: 'ডায়াবেটিস না থাকলে নিরাপদ',
    summary: 'গর্ভবতী মায়ের জন্য পাস্তুরিত/খাঁটি মধু অল্প পরিমাণে নিরাপদ।',
    detail: 'গলা ব্যথা বা সর্দিতে গরম পানির সাথে ১ চা চামচ মধু খাওয়া যায়। তবে ১ বছরের কম বয়সী শিশুকে মধু দেওয়া নিষেধ।',
  },
  {
    id: 'nuts',
    name: 'কাঠবাদাম, কাজুবাদাম ও আখরোট',
    keywords: 'almonds nuts badam বাদাম',
    status: 'safe',
    trimester: 'প্রতিদিন ১ মুঠো নিরাপদ',
    summary: 'শিশুর মস্তিষ্ক বিকাশের জন্য স্বাস্থ্যকর ফ্যাট ও প্রোটিন দেয়।',
    detail: 'রাতে ভিজিয়ে রাখা ৫–৬টি কাঠবাদাম সকালে খেলে পুষ্টি ভালোভাবে শোষিত হয়।',
  },
  {
    id: 'isabgul',
    name: 'ইসবগুলের ভুসি',
    keywords: 'isabgul psyllium কোষ্ঠকাঠিন্য',
    status: 'safe',
    trimester: 'কোষ্ঠকাঠিন্যে নিরাপদ',
    summary: 'গর্ভাবস্থার কোষ্ঠকাঠিন্য কমাতে প্রাকৃতিক ও নিরাপদ সমাধান।',
    detail: '১ গ্লাস পানিতে ১–২ চা চামচ ইসবগুল মিশিয়ে সাথে সাথে পান করুন এবং সারাদিন পর্যাপ্ত পানি খান।',
  },
  {
    id: 'betel-tobacco',
    name: 'পান, জর্দা, গুল ও ধূমপান',
    keywords: 'paan jorda tobacco smoking cigarette পান জর্দা সিগারেট',
    status: 'avoid',
    trimester: 'সম্পূর্ণ নিষিদ্ধ',
    summary: 'গর্ভস্থ শিশুর বৃদ্ধি ব্যাহত করে এবং কম ওজন ও গর্ভপাতের মারাত্মক ঝুঁকি বাড়ায়।',
    detail: 'জর্দা, সাদাপাতা, গুল ও পরোক্ষ ধূমপান (অন্যের সিগারেটের ধোঁয়া) থেকেও সম্পূর্ণ দূরে থাকুন।',
  },
  {
    id: 'unpasteurized-cheese',
    name: 'আধ-সিদ্ধ মাংস বা কাঁচা সস/মেয়োনিজ',
    keywords: 'raw meat mayonnaise steak burger কাঁচা মাংস',
    status: 'avoid',
    trimester: 'পুরো গর্ভাবস্থায় এড়িয়ে চলুন',
    summary: 'টক্সোপ্লাজমোসিস ও ব্যাকটেরিয়া সংক্রমণের ঝুঁকি এড়াতে পূর্ণ-সিদ্ধ মাংস খান।',
    detail: 'গরু, খাসি বা মুরগির মাংস যেন ভেতরে একদম লালচে না থাকে; ভালোভাবে সেদ্ধ করে খান।',
  },
];

const QUICK_CHIPS = ['আনারস', 'পেঁপে', 'ডাবের পানি', 'কফি', 'কালোজিরা', 'খেজুর', 'কলিজা', 'ফুচকা'];

const STATUS_META = {
  safe: {
    label: 'নিরাপদ',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    color: '#047857',
    Icon: CheckCircle2,
  },
  caution: {
    label: 'সতর্কতা',
    bg: '#FFFBEB',
    border: '#FDE68A',
    color: '#B45309',
    Icon: AlertTriangle,
  },
  avoid: {
    label: 'এড়িয়ে চলুন',
    bg: '#FFF1F2',
    border: '#FECDD3',
    color: '#BE123C',
    Icon: XCircle,
  },
};

export default function FoodSafetyGuideCard() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'safe' | 'caution' | 'avoid'
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOD_SAFETY_ITEMS.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${item.name} ${item.keywords} ${item.summary} ${item.detail}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query, statusFilter]);

  const visibleItems = query.trim() || statusFilter !== 'all' || showAll ? filtered : filtered.slice(0, 6);

  return (
    <div className="pc-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 19, color: '#0F2942', margin: '0 0 3px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            🥗 কী খাবেন / কী খাবেন না সার্চ গাইড
          </h2>
          <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>
            যেকোনো খাবার লিখে খুঁজুন — অফলাইনেও কাজ করে
          </p>
        </div>
        <span style={{ fontSize: 11.5, fontWeight: 800, color: '#0D7C73', background: '#ECFDF8', border: '1px solid #99F6E4', padding: '4px 10px', borderRadius: 999 }}>
          {filtered.length}টি খাবার
        </span>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', marginBottom: 10 }}>
        <Search size={16} color="#64748B" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input
          type="text"
          className="pc-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="খাবারের নাম লিখুন (যেমন: আনারস, পেঁপে, ডাব, কফি, কলিজা...)"
          style={{ paddingLeft: 38, paddingRight: query ? 36 : 12 }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="সার্চ মুছুন"
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: '#E2E8F0',
              color: '#334155',
              width: 24,
              height: 24,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Quick-Tap Popular Food Chips */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {QUICK_CHIPS.map((chip) => {
          const active = query.trim() === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(active ? '' : chip)}
              style={{
                border: active ? '1px solid #0D7C73' : '1px solid #E2E8F0',
                background: active ? '#ECFDF8' : '#F8FAFC',
                color: active ? '#0D7C73' : '#475569',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {[
          { key: 'all', label: 'সবগুলো' },
          { key: 'safe', label: '✅ নিরাপদ' },
          { key: 'caution', label: '⚠️ সতর্কতা' },
          { key: 'avoid', label: '🚫 এড়িয়ে চলুন' },
        ].map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              style={{
                border: active ? '1px solid #0F2942' : '1px solid #E2E8F0',
                background: active ? '#0F2942' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#334155',
                borderRadius: 10,
                padding: '6px 11px',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Results List */}
      {visibleItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '18px 12px', borderRadius: 14, background: '#F8FAFC', border: '1px dashed #CBD5E1' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            “{query}” তালিকায় পাওয়া যায়নি
          </div>
          <div style={{ fontSize: 12.5, color: '#64748B' }}>
            যেকোনো নির্দিষ্ট খাবার বা অ্যালার্জির বিষয়ে গাইনী ডাক্তারের পরামর্শ নিন।
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 9 }}>
          {visibleItems.map((item) => {
            const meta = STATUS_META[item.status];
            const StatusIcon = meta.Icon;
            return (
              <div
                key={item.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: '#FFFFFF',
                  border: `1px solid ${meta.border}`,
                  boxShadow: '0 2px 6px rgba(15, 41, 66, 0.03)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942' }}>{item.name}</div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: meta.color,
                      background: meta.bg,
                      border: `1px solid ${meta.border}`,
                      padding: '3px 9px',
                      borderRadius: 999,
                    }}
                  >
                    <StatusIcon size={13} /> {meta.label}
                  </span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0D7C73', marginBottom: 4 }}>
                  {item.trimester}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', lineHeight: 1.5, marginBottom: 3 }}>
                  {item.summary}
                </div>
                <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.58 }}>
                  {item.detail}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!query.trim() && statusFilter === 'all' && filtered.length > 6 && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          style={{
            marginTop: 12,
            width: '100%',
            padding: '10px 14px',
            borderRadius: 12,
            border: '1px solid #CBD5E1',
            background: '#F8FAFC',
            color: '#0F2942',
            fontSize: 13.5,
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {showAll ? 'সংক্ষেপে দেখুন ▲' : `আরও ${filtered.length - 6}টি খাবার দেখুন ▼`}
        </button>
      )}
    </div>
  );
}
