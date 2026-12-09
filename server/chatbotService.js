// chatbotService.js
const axios = require('axios');
const { getFirestore } = require('firebase-admin/firestore');
const { getApps } = require('firebase-admin/app');
require('dotenv').config();

// ✅ .env থেকে Key নেওয়া হচ্ছে
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

let db;
if (getApps().length > 0) {
  db = getFirestore();
}

const HOSPITAL_ID = 'alafiyah_main';

// ✅ নির্দিষ্ট কিছু প্রশ্নের জন্য ফিক্সড উত্তর
const FIXED_RESPONSES = {
  address: 'আমাদের ঠিকানা:\n📍 বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।\n\nনিচের লিংকে ক্লিক করে গুগল ম্যাপে আমাদের অবস্থান দেখতে পারেন।',
  phone: 'আল-আফিয়া হাসপাতালের হেল্পলাইন:\n📞 ০১৮৮৬-৭৭৬৫১২\n\nযেকোনো প্রয়োজনে কল করুন।',
  test: 'চট্টগ্রামে সাশ্রয়ী মূল্যে উন্নতমানের স্বাস্থ্যসেবা পেতে চলে আসুন আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার-এ।\n\nএখানে পাচ্ছেন সকল ধরনের প্যাথলজি পরীক্ষা, রেডিওলজি, আল্ট্রাসনোগ্রাফি, এক্স-রে ও ইকোসহ বিভিন্ন ডায়াগনস্টিক সেবা। পাশাপাশি থাকছে আকর্ষণীয় ডিসকাউন্টের সুবিধা।',
  booking: 'সিরিয়াল নিতে:\n১. ডাক্তারের নাম বা বিভাগ লিখুন (যেমন: "মেডিসিন ডাক্তার")।\n২. ডাক্তারের কার্ডের নিচে "সিরিয়াল দিন" বাটনে ক্লিক করুন।\n৩. নাম, মোবাইল নম্বর দিন।\n৪. "বুকিং নিশ্চিত করুন" চাপুন।',
};

// ✅ ১. এমবেডিং তৈরি (Google API)
async function getEmbedding(text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent`;
  try {
    const response = await axios.post(
      url,
      { model: 'models/gemini-embedding-001', content: { parts: [{ text: text }] } },
      { headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY } }
    );
    return response.data.embedding.values;
  } catch (error) {
    throw new Error(JSON.stringify(error.response?.data || error.message), { cause: error });
  }
}

// ✅ ২. উত্তর তৈরি (Groq API) - অজানা প্রশ্নের জন্য
async function generateAnswer(prompt) {
  const url = `https://api.groq.com/openai/v1/chat/completions`;

  const systemPrompt = `
আপনি আল-আফিয়া হাসপাতালের একজন সহকারী।
কঠোর নিয়ম:
- কখনো বলবেন না আপনি AI, চ্যাটবট বা ভাষা-মডেল।
- কোনো ভূমিকা দেবেন না। সরাসরি উত্তর দিন।
- সর্বোচ্চ ২টি ছোট বাক্যে উত্তর দিন।
- রোগীর ভাষায় (বাংলা/ইংরেজি) উত্তর দিন।
- হাসপাতালের ঠিকানা: বাকলিয়া এক্সেস রোড, চট্টগ্রাম।
- ফোন: ০১৮৮৬-৭৭৬৫১২।
`;

  try {
    const response = await axios.post(
      url,
      {
        model: 'openai/gpt-oss-20b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
        max_tokens: 200,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
      }
    );
    return response.data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Groq API Error:', error.response?.data || error.message);
    return 'দুঃখিত, এই মুহূর্তে উত্তর দিতে পারছি না। অনুগ্রহ করে আবার চেষ্টা করুন বা হাসপাতালে কল করুন: ০১৮৮৬-৭৭৬৫১২';
  }
}

// ✅ কোসাইন সিমিলারিটি (zero-norm ও length-safe)
function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ✅ বাংলাদেশ সময় (UTC+6) হেল্পার
function getBDDayNameBn() {
  const daysBn = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const now = new Date();
  const bdTime = new Date(now.getTime() + (now.getTimezoneOffset() + 360) * 60000);
  return daysBn[bdTime.getDay()];
}

// ✅ ইন-মেমরি ক্যাশ (৫ মিনিট TTL) — Firestore Read ও ল্যাটেন্সি কমানোর জন্য
const CACHE_TTL_MS = 5 * 60 * 1000;
let knowledgeCache = { data: null, expiresAt: 0 };
let doctorsEmbeddingCache = { data: null, expiresAt: 0 };

function clearChatbotCache() {
  knowledgeCache = { data: null, expiresAt: 0 };
  doctorsEmbeddingCache = { data: null, expiresAt: 0 };
}

async function getCachedKnowledge() {
  if (knowledgeCache.data && Date.now() < knowledgeCache.expiresAt) {
    return knowledgeCache.data;
  }
  const snap = await db.collection('hospitals').doc(HOSPITAL_ID).collection('chatbot_knowledge').get();
  const items = snap.docs.map((d) => d.data()).filter((d) => d && d.question && d.answer);
  knowledgeCache = { data: items, expiresAt: Date.now() + CACHE_TTL_MS };
  return items;
}

async function getCachedDoctorsWithEmbeddings() {
  if (doctorsEmbeddingCache.data && Date.now() < doctorsEmbeddingCache.expiresAt) {
    return doctorsEmbeddingCache.data;
  }
  const deptSnapshot = await db.collection('hospitals').doc(HOSPITAL_ID).collection('departments').get();
  const fetchTasks = [];

  for (const deptDoc of deptSnapshot.docs) {
    const deptData = deptDoc.data();
    const doctorsArray = deptData.doctors || [];
    doctorsArray.forEach((docItem, originalIndex) => {
      if (!docItem?.id) return;
      fetchTasks.push(
        deptDoc.ref
          .collection('doctors')
          .doc(docItem.id)
          .get()
          .then((subDocSnap) => {
            const subData = subDocSnap.exists ? subDocSnap.data() : null;
            if (subData && Array.isArray(subData.embedding)) {
              return {
                id: docItem.id,
                name: docItem.name || 'Unknown',
                specialty: docItem.specialty || '',
                timeSlots: docItem.timeSlots || [],
                imageUrl: docItem.imageUrl || '',
                deptName: deptData.name || '',
                text: subData.text || '',
                embedding: subData.embedding,
                originalIndex,
              };
            }
            return null;
          })
          .catch(() => null)
      );
    });
  }

  const results = (await Promise.all(fetchTasks)).filter(Boolean);
  doctorsEmbeddingCache = { data: results, expiresAt: Date.now() + CACHE_TTL_MS };
  return results;
}

// ✅ ৪. মূল ফাংশন
async function getChatbotAnswer(userQuestion) {
  try {
    if (!db) throw new Error('ডেটাবেস কানেক্টেড নেই।');
    const lowerQuestion = userQuestion.toLowerCase();

    // ✅ ১. ফিক্সড উত্তর চেক
    if (lowerQuestion.includes('ঠিকানা') || lowerQuestion.includes('লোকেশন') || lowerQuestion.includes('address') || lowerQuestion.includes('location')) {
       return { text: FIXED_RESPONSES.address, doctors: [] };
    }
    if (lowerQuestion.includes('ফোন') || lowerQuestion.includes('মোবাইল') || lowerQuestion.includes('হেল্পলাইন') || lowerQuestion.includes('contact') || lowerQuestion.includes('phone')) {
       return { text: FIXED_RESPONSES.phone, doctors: [] };
    }
    if (/টেস্ট|পরীক্ষা|ডায়াগনস্টিক|ডায়াগনস্টিক|প্যাথলজি|এক্স-রে|আল্ট্রা|ইকো|test|pathology|diagnostic/i.test(lowerQuestion)) {
       return { text: FIXED_RESPONSES.test, doctors: [] };
    }
    if ((/সিরিয়াল|সিরিয়াল|বুকিং|appointment|booking/i.test(lowerQuestion)) && (/কিভাবে|কীভাবে|নিয়ম|নিয়ম|how/i.test(lowerQuestion))) {
       return { text: FIXED_RESPONSES.booking, doctors: [] };
    }

    // ✅ ২. ডাক্তার সংক্রান্ত প্রশ্ন কি না চেক
    const isDoctorQuery = /ডাক্তার|ডাঃ|doctor|dr\b|মেডিসিন|গাইনী|সার্জারি|কার্ডিও|শিশু|চর্ম|নাক|কান|গলা|specialist|বিশেষজ্ঞ/i.test(lowerQuestion);

        if (!isDoctorQuery) {
      // ২.১: অ্যাডমিনের শেখানো নলেজ চেক (ক্যাশড স্মার্ট কিওয়ার্ড ম্যাচিং)
      const knowledgeItems = await getCachedKnowledge();
      let matchedKnowledge = null;
      let highestMatchScore = 0;

      // ক্লিন টেক্সট তৈরি (স্পেস ও বিরামচিহ্ন বাদ দিয়ে)
      const cleanInput = lowerQuestion.replace(/[^\w\s\u0980-\u09FF]/gi, '').trim();
      const inputWords = cleanInput.split(/\s+/);

      knowledgeItems.forEach((data) => {
        const cleanQuestion = String(data.question).replace(/[^\w\s\u0980-\u09FF]/gi, '').trim();
        const questionWords = cleanQuestion.split(/\s+/);
        
        // কতগুলো শব্দ মিলছে তা গণনা করা
        let matchCount = 0;
        questionWords.forEach(qw => {
          if (qw && (inputWords.includes(qw) || cleanInput.includes(qw))) {
            matchCount++;
          }
        });

        if (matchCount > 0) {
          const score = matchCount / Math.max(questionWords.length, 1);
          if (score > highestMatchScore) {
            highestMatchScore = score;
            matchedKnowledge = data.answer;
          }
        }
      });

      // যদি কাছাকাছি কোনো শব্দ মিলে যায়
      if (matchedKnowledge && highestMatchScore > 0.3) {
        return { text: matchedKnowledge, doctors: [] };
      }

      // ২.২: নলেজে না থাকলে AI মানুষের মতো বুদ্ধিমান উত্তর দিবে (Fallback)
      const aiPrompt = `
        তুমি আল-আফিয়া হাসপাতালের একজন আন্তরিক, বিনয়ী এবং বুদ্ধিমান প্রতিনিধি। 
        রোগীর প্রশ্ন: "${userQuestion}"
        
        তুমি কোনো রোবট নও, মানুষের মতো স্বাভাবিকভাবে (২-৩ বাক্যে) উত্তর দাও। 
        যদি কেউ "হ্যালো", "হাই" বা "সালাম" বলে, তবে হাসপাতালের পক্ষ থেকে স্বাগতম জানাও এবং জিজ্ঞেস করো কীভাবে সাহায্য করতে পারেন।
        যদি রোগী হাসপাতাল, ডাক্তার বা স্বাস্থ্যসেবা সম্পর্কিত কিছু জিজ্ঞেস করে যা তুমি জানো না, তবে বিনয়ের সাথে বলো: "এই বিষয়ে বিস্তারিত জানতে আমাদের হেল্পলাইনে কল করুন: ০১৮৮৬-৭৭৬৫১২"।
        অপ্রাসঙ্গিক বা আজেবাজে প্রশ্নের উত্তর দিও না, শুধু ভদ্রভাবে জানিয়ে দাও যে তুমি শুধু হাসপাতালের তথ্য দিতে পারো।
      `;
      const aiAnswer = await generateAnswer(aiPrompt);
      return { text: aiAnswer, doctors: [] };
    }

    // ✅ ৩. ডাক্তার সার্চ লজিক (BD timezone + cached embeddings)
    const isAskingForToday = lowerQuestion.includes('আজ') || lowerQuestion.includes('today') || lowerQuestion.includes('আজকের');
    const departmentsList = ['মেডিসিন', 'গাইনী', 'সার্জারি', 'কার্ডিওলজি', 'অর্থোপেডিক', 'শিশু', 'চর্ম', 'নাক-কান-গলা'];
    const matchedDeptKeyword = departmentsList.find(dept => lowerQuestion.includes(dept));

    const todayBn = getBDDayNameBn();

    let activeDoctorIds = [];
    try {
      const panelRef = db.collection('hospitals').doc(HOSPITAL_ID).collection('panels').doc(todayBn);
      const panelSnap = await panelRef.get();
      if (panelSnap.exists) activeDoctorIds = panelSnap.data().activeDoctorIds || [];
    } catch {
      // ignore panel lookup error
    }

    const [qEmbedding, cachedDoctors] = await Promise.all([
      getEmbedding(userQuestion),
      getCachedDoctorsWithEmbeddings(),
    ]);

    const activeIdSet = new Set(activeDoctorIds);
    const allDocs = cachedDoctors.filter((docItem) => {
      if (!activeIdSet.has(docItem.id)) return false;
      if (matchedDeptKeyword) {
        return (
          (docItem.deptName && docItem.deptName.includes(matchedDeptKeyword)) ||
          (docItem.specialty && docItem.specialty.includes(matchedDeptKeyword)) ||
          (docItem.name && docItem.name.includes(matchedDeptKeyword))
        );
      }
      return true;
    });

    let matchedDoctors = [];
    let isSpecificDoctorSearch = false;

    if (allDocs.length > 0) {
      const scoredDocs = allDocs.map(doc => ({ ...doc, score: cosineSimilarity(qEmbedding, doc.embedding) }));

      const specificMatches = scoredDocs.filter(doc => {
         if (doc.name && lowerQuestion.includes(doc.name.toLowerCase())) return true;
         const nameParts = (doc.name || '').split(' ');
         return nameParts.some(part => part.length > 2 && lowerQuestion.includes(part.toLowerCase()));
      });

      if (specificMatches.length > 0) {
        isSpecificDoctorSearch = true;
        matchedDoctors = specificMatches.sort((a, b) => b.score - a.score).slice(0, 1); 
      } else {
        if (isAskingForToday) {
          matchedDoctors = scoredDocs.sort((a, b) => a.originalIndex - b.originalIndex).slice(0, 15); 
        } else {
          let relevantDocs = scoredDocs.filter(doc => doc.score > 0.2);
          if (relevantDocs.length === 0) relevantDocs = scoredDocs.sort((a, b) => b.score - a.score).slice(0, 3);
          matchedDoctors = relevantDocs.sort((a, b) => a.originalIndex - b.originalIndex).slice(0, 5);
        }
      }
    }

    if (matchedDoctors.length > 0) {
      let responseText = `${matchedDoctors.length} জন ডাক্তার পাওয়া গেছে:`;
      if (isSpecificDoctorSearch) responseText = `ডাক্তারের তথ্য নিচে দেওয়া হলো।`;
      else if (isAskingForToday && matchedDeptKeyword) responseText = `আজকের ${matchedDeptKeyword} বিভাগের ডাক্তার:`;
      else if (isAskingForToday) responseText = `আজকের ডাক্তার:`;
      return { text: responseText, doctors: matchedDoctors };
    }

    if (matchedDeptKeyword || isAskingForToday) {
      return { text: 'এই বিষয়ে কোনো ডাক্তার পাওয়া যায়নি। অন্য নাম বা বিভাগ দিয়ে খুঁজুন।', doctors: [] };
    }

    return { text: 'ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।', doctors: [] };

  } catch (error) {
    console.error('Chatbot Service Error:', error.message);
    throw new Error(error.message, { cause: error });
  }
}

module.exports = { getChatbotAnswer, clearChatbotCache };