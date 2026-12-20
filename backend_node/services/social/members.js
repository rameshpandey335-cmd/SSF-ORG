// Daily membership invitation for the Social Publisher.
//
// One post a day that sends readers to the real /Members page, where every way
// of joining SSF (ordinary / life / patron member, volunteer, donor, partner)
// and the share options live. The angles rotate by calendar day, so the stream
// never runs dry and never repeats the same wording two days running.
//
// Every figure here is taken from SSF's own published pages: the three tiers and
// their contributions from `src/components/MemberForm.jsx`, the hard-copy
// application route `/MembershipHardcopy`, and the "pay only to the official
// account" warning from the membership rules. Nothing is invented.
const { SocialPost } = require('../../models/social');

const MEMBERS_URL = 'https://swastiksrijan.org/Members';
const HARDCOPY_URL = 'https://swastiksrijan.org/MembershipHardcopy';
const WEBSITE = 'https://swastiksrijan.org';

const TAGS = '#SwastikSrijan #SSF #Membership #JoinUs #NGO #SocialImpact';

// Real photos from the site, one per angle, so the feed does not repeat the
// same picture twelve days running. All paths exist under /images/real.
const IMAGES = {
  'three-tiers': 'ssf_event_members.jpg',
  ordinary: 'community-education-meeting.jpg',
  life: 'ngo_event_1.jpg',
  patron: 'leadership.jpg',
  process: 'office_banner.jpg',
  safety: 'bank-account-success.jpg',
  'volunteer-vs-member': 'service-without-asking.jpg',
  share: 'women_community_meeting.jpg',
  hardcopy: 'academy-board-compliance.jpg',
  renewal: 'ngo_event_2.jpg',
  'women-youth': 'women_empowerment_tailoring.jpg',
  'why-member': 'rural-awareness.jpg',
};
const DEFAULT_IMAGE = 'ssf_event_members.jpg';

const ANGLES = [
  {
    id: 'three-tiers',
    titleEn: 'Three ways to become an SSF member',
    titleHi: 'SSF सदस्य बनने के तीन तरीके',
    pointsEn: [
      'Ordinary Member — ₹100 per month or ₹1,200 per year.',
      'Life Member — ₹8,000 or more, as per the bylaws.',
      'Patron Member — ₹10,000 or more, one-time or in up to 12 instalments within a year.',
    ],
    pointsHi: [
      'साधारण सदस्य — ₹100 प्रति माह या ₹1,200 प्रति वर्ष।',
      'आजीवन सदस्य — नियमावली के अनुसार ₹8,000 या अधिक।',
      'संरक्षक सदस्य — ₹10,000 या अधिक, एकमुश्त या एक वर्ष में अधिकतम 12 किस्तों में।',
    ],
    ctaEn: 'Open the Members page and choose the tier that fits you.',
    ctaHi: 'सदस्यता पेज खोलें और अपने अनुसार श्रेणी चुनें।',
  },
  {
    id: 'ordinary',
    titleEn: 'Membership starts at ₹100 a month',
    titleHi: 'सदस्यता ₹100 प्रति माह से शुरू होती है',
    pointsEn: [
      'The Ordinary Member tier is ₹100 per month or ₹1,200 per year.',
      'It stays valid for the period you have paid for.',
      'A six-month non-payment clause applies, as written in Rule 5(C).',
    ],
    pointsHi: [
      'साधारण सदस्यता ₹100 प्रति माह या ₹1,200 प्रति वर्ष है।',
      'यह उस अवधि तक मान्य रहती है जिसका भुगतान आपने किया है।',
      'नियम 5(C) के अनुसार छह माह भुगतान न करने पर प्रावधान लागू होता है।',
    ],
    ctaEn: '₹100 a month is one cup of tea a week — and it keeps a mission running.',
    ctaHi: '₹100 प्रति माह यानी सप्ताह में एक कप चाय — और एक मिशन चलता रहता है।',
  },
  {
    id: 'life',
    titleEn: 'Life membership — one contribution, lifelong association',
    titleHi: 'आजीवन सदस्यता — एक अंशदान, जीवनभर का जुड़ाव',
    pointsEn: [
      'Life Member contribution is ₹8,000 or more, as per the bylaws.',
      'No monthly renewal after that.',
      'Your membership record stays in the SSF register.',
    ],
    pointsHi: [
      'आजीवन सदस्यता अंशदान नियमावली के अनुसार ₹8,000 या अधिक है।',
      'इसके बाद हर माह नवीनीकरण की आवश्यकता नहीं।',
      'आपका सदस्यता रिकॉर्ड SSF रजिस्टर में दर्ज रहता है।',
    ],
    ctaEn: 'For those who want to stay connected for life, this is the simplest route.',
    ctaHi: 'जो जीवनभर जुड़े रहना चाहते हैं, उनके लिए यह सबसे आसान रास्ता है।',
  },
  {
    id: 'patron',
    titleEn: 'Patron membership — lead from the front',
    titleHi: 'संरक्षक सदस्यता — आगे बढ़कर साथ दें',
    pointsEn: [
      'Patron Member contribution is ₹10,000 or more.',
      'Pay one-time, or in up to 12 instalments within one year.',
      'All instalments must be completed within that year.',
    ],
    pointsHi: [
      'संरक्षक सदस्य अंशदान ₹10,000 या अधिक है।',
      'एकमुश्त या एक वर्ष के भीतर अधिकतम 12 किस्तों में भुगतान करें।',
      'सभी किस्तें उसी एक वर्ष में पूरी करनी होंगी।',
    ],
    ctaEn: 'Patron members give the foundation the stability to plan long-term work.',
    ctaHi: 'संरक्षक सदस्य संस्था को दीर्घकालिक कार्य योजना बनाने की स्थिरता देते हैं।',
  },
  {
    id: 'process',
    titleEn: 'How SSF membership actually works — four steps',
    titleHi: 'SSF सदस्यता कैसे होती है — चार चरण',
    pointsEn: [
      'Fill the membership form on the Members page.',
      'The committee reviews your application.',
      'Pay only after the committee approves — to the official SSF account.',
      'Your membership record and ID card follow.',
    ],
    pointsHi: [
      'सदस्यता पेज पर फ़ॉर्म भरें।',
      'समिति आपके आवेदन की समीक्षा करती है।',
      'समिति की स्वीकृति के बाद ही भुगतान करें — केवल SSF के आधिकारिक खाते में।',
      'इसके बाद सदस्यता रिकॉर्ड और पहचान पत्र मिलता है।',
    ],
    ctaEn: 'No agent, no middleman — the process runs through the official page.',
    ctaHi: 'कोई एजेंट नहीं, कोई बिचौलिया नहीं — पूरी प्रक्रिया आधिकारिक पेज से चलती है।',
  },
  {
    id: 'safety',
    titleEn: 'Never pay membership money to an individual',
    titleHi: 'सदस्यता का पैसा किसी व्यक्ति को कभी न दें',
    pointsEn: [
      'Membership contribution goes only to the official SSF account.',
      'Pay only after the committee approves your application.',
      'Ask for the receipt every time.',
    ],
    pointsHi: [
      'सदस्यता अंशदान केवल SSF के आधिकारिक खाते में जाता है।',
      'समिति द्वारा आवेदन स्वीकृत होने के बाद ही भुगतान करें।',
      'हर बार रसीद अवश्य लें।',
    ],
    ctaEn: 'A genuine role in SSF is never sold by an individual.',
    ctaHi: 'SSF में असली सदस्यता कोई व्यक्ति बेचता नहीं है।',
  },
  {
    id: 'volunteer-vs-member',
    titleEn: 'Volunteer or member — you can be both',
    titleHi: 'स्वयंसेवक या सदस्य — आप दोनों हो सकते हैं',
    pointsEn: [
      'Volunteer registration is free — no fee is charged for it.',
      'Membership is the formal, long-term association with a contribution.',
      'Many volunteers become members after their first project.',
    ],
    pointsHi: [
      'स्वयंसेवक पंजीकरण निःशुल्क है — इसका कोई शुल्क नहीं।',
      'सदस्यता अंशदान के साथ औपचारिक, दीर्घकालिक जुड़ाव है।',
      'कई स्वयंसेवक अपने पहले कार्य के बाद सदस्य बन जाते हैं।',
    ],
    ctaEn: 'Start where you are — with time, or with a contribution.',
    ctaHi: 'जहाँ हैं वहीं से शुरू करें — समय से, या अंशदान से।',
  },
  {
    id: 'share',
    titleEn: 'One share can bring one more member',
    titleHi: 'एक शेयर एक और सदस्य जोड़ सकता है',
    pointsEn: [
      'Open the Members page and use the share option there.',
      'Send it to five people who care about education, health or the environment.',
      'Ask one of them to join today.',
    ],
    pointsHi: [
      'सदस्यता पेज खोलें और वहाँ दिया शेयर विकल्प इस्तेमाल करें।',
      'इसे उन पाँच लोगों को भेजें जिन्हें शिक्षा, स्वास्थ्य या पर्यावरण की चिंता है।',
      'उनमें से एक से आज ही जुड़ने के लिए कहें।',
    ],
    ctaEn: 'Sharing costs nothing and reaches further than any advertisement.',
    ctaHi: 'शेयर करने में कुछ खर्च नहीं होता और यह किसी विज्ञापन से दूर तक पहुँचता है।',
  },
  {
    id: 'hardcopy',
    titleEn: 'No internet? Apply on paper',
    titleHi: 'इंटरनेट नहीं है? कागज़ पर आवेदन करें',
    pointsEn: [
      'The hard-copy membership application is available as a PDF.',
      'Download it, print it, fill it and submit it to the SSF team.',
      'The same rules and the same contribution apply.',
    ],
    pointsHi: [
      'सदस्यता का हार्ड-कॉपी आवेदन PDF में उपलब्ध है।',
      'डाउनलोड करें, प्रिंट करें, भरें और SSF टीम को दें।',
      'नियम और अंशदान वही रहते हैं।',
    ],
    ctaEn: `Hard-copy form: ${HARDCOPY_URL}`,
    ctaHi: `हार्ड-कॉपी फ़ॉर्म: ${HARDCOPY_URL}`,
  },
  {
    id: 'renewal',
    titleEn: 'Keep your membership alive — renew in time',
    titleHi: 'अपनी सदस्यता जीवित रखें — समय पर नवीनीकरण करें',
    pointsEn: [
      'Ordinary membership is ₹1,200 a year, or ₹100 a month.',
      'It stays valid for the period you have paid for.',
      'Renewing on time keeps your record and your role active.',
    ],
    pointsHi: [
      'साधारण सदस्यता ₹1,200 प्रति वर्ष या ₹100 प्रति माह है।',
      'यह उस अवधि तक मान्य रहती है जिसका भुगतान किया गया है।',
      'समय पर नवीनीकरण से आपका रिकॉर्ड और भूमिका सक्रिय रहती है।',
    ],
    ctaEn: 'A membership that lapses quietly also loses its voice in the general body.',
    ctaHi: 'चुपचाप समाप्त हुई सदस्यता महासभा में अपनी आवाज़ भी खो देती है।',
  },
  {
    id: 'women-youth',
    titleEn: 'Bring one woman and one young person with you',
    titleHi: 'एक महिला और एक युवा साथ लाएँ',
    pointsEn: [
      'SSF works on education, skill development, women and child welfare.',
      'Membership is open to any adult who shares these values.',
      'Institutions and professionals can join as partners too.',
    ],
    pointsHi: [
      'SSF शिक्षा, कौशल विकास, महिला एवं बाल कल्याण पर कार्य करता है।',
      'सदस्यता हर उस वयस्क के लिए खुली है जो इन मूल्यों से सहमत हो।',
      'संस्थाएँ और पेशेवर भी साझेदार बन सकते हैं।',
    ],
    ctaEn: 'A movement grows when one member brings another.',
    ctaHi: 'आंदोलन तब बढ़ता है जब एक सदस्य दूसरे को जोड़ता है।',
  },
  {
    id: 'why-member',
    titleEn: 'Why become a member instead of only following the page',
    titleHi: 'सिर्फ़ पेज फ़ॉलो करने के बजाय सदस्य क्यों बनें',
    pointsEn: [
      'Members are part of the general body that reviews the year’s work.',
      'Membership carries a recorded identity — a membership number and ID card.',
      'A follower can share; a member can also decide.',
    ],
    pointsHi: [
      'सदस्य महासभा का हिस्सा होते हैं, जो वर्ष के कार्य की समीक्षा करती है।',
      'सदस्यता के साथ दर्ज पहचान होती है — सदस्यता संख्या और पहचान पत्र।',
      'फ़ॉलोअर शेयर कर सकता है; सदस्य निर्णय में भी शामिल हो सकता है।',
    ],
    ctaEn: 'Follow the work, then step inside and help decide it.',
    ctaHi: 'काम को फ़ॉलो करें, फिर अंदर आकर निर्णय में सहयोग दें।',
  },
];

function localDateParts(date, tz) {
  const p = {};
  for (const part of new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)) p[part.type] = part.value;
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day) };
}

function buildBody(angle, lang) {
  const en = lang === 'en';
  const lines = [
    en ? '🤝 Swastik Srijan Foundation Samiti — become a member' : '🤝 स्वास्तिक सृजन फाउंडेशन समिति — सदस्य बनें',
    en ? angle.titleEn : angle.titleHi,
    ...(en ? angle.pointsEn : angle.pointsHi).map((x) => `• ${x}`),
    en ? angle.ctaEn : angle.ctaHi,
    en ? `🔗 Members page: ${MEMBERS_URL}` : `🔗 सदस्यता पेज: ${MEMBERS_URL}`,
    en
      ? 'Join yourself, and forward this post to one friend who should join too.'
      : 'आप स्वयं जुड़ सकते हैं, और किसी एक मित्र को यह पोस्ट शेयर भी कर सकते हैं।',
    TAGS,
  ];
  return lines.join('\n\n');
}

// One post a day, rotating through ANGLES by calendar day. Idempotent per
// postDate so the 5-minute timer can never mint two membership posts a day.
async function planMembersPost(date = new Date()) {
  const publisher = require('./publisher');
  const tz = await publisher.timezone();
  const { y, m, d } = localDateParts(date, tz);
  const dateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const existing = await SocialPost.findOne({ where: { postDate: dateKey, kind: 'members' } });
  if (existing) return [];

  const dayIndex = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const angle = ANGLES[dayIndex % ANGLES.length];
  const rawTime = String(await publisher.getConfig('membersTime', '10:00'));
  const time = /^([01]?\d|2[0-3]):[0-5]\d$/.test(rawTime) ? rawTime : '10:00';
  const [hh, mm] = time.split(':').map(Number);
  // IST is UTC+5:30; convert the local slot into the UTC instant to store.
  const utcMinutes = hh * 60 + mm - 330;
  const dayOffset = Math.floor(utcMinutes / 1440);
  const rem = ((utcMinutes % 1440) + 1440) % 1440;

  const seq = Number((await publisher.getConfig('post_seq', 0)) || 0) + 1;
  await publisher.setConfig('post_seq', seq);

  const post = await SocialPost.create({
    postRef: `MEMBERS-${y}-${String(seq).padStart(4, '0')}`,
    postDate: dateKey,
    slot: 'members',
    topicKey: `members-${angle.id}`,
    category: 'membership',
    titleEn: angle.titleEn,
    titleHi: angle.titleHi,
    bodyEn: buildBody(angle, 'en'),
    bodyHi: buildBody(angle, 'hi'),
    hashtags: TAGS,
    imageUrl: `${WEBSITE}/images/real/${IMAGES[angle.id] || DEFAULT_IMAGE}`,
    data: { subtitleEn: 'Membership · सदस्यता', subtitleHi: 'सदस्यता · Membership' },
    kind: 'members',
    status: 'draft',
    scheduledFor: new Date(Date.UTC(y, m - 1, d + dayOffset, Math.floor(rem / 60), rem % 60, 0)),
    createdBy: 'members-scheduler',
  });
  return [post];
}

module.exports = { planMembersPost, ANGLES, IMAGES, MEMBERS_URL };
