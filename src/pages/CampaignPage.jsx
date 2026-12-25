import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  FaBook,
  FaStethoscope,
  FaUsers,
  FaSeedling,
  FaHandsHelping,
  FaBuilding,
  FaCalendarAlt,
  FaChartLine,
  FaFileAlt,
  FaArrowRight,
  FaLaptop,
  FaGraduationCap,
  FaClipboardCheck,
  FaHeart,
  FaShareAlt,
  FaWhatsapp,
  FaFacebookF,
  FaLink,
} from "react-icons/fa";
import { motion } from "framer-motion";
import BannerHero from "../components/BannerHero";
import DonationCTA from "../components/DonationCTA";


function CampaignShare({ title, description, slug }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `https://swastiksrijan.org/Campaign#${slug}`;
  const shareText = `${title} — Swastik Srijan Foundation Samiti. ${description} ${shareUrl}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      window.prompt("Copy this campaign link:", shareUrl);
    }
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url: shareUrl });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    await copyLink();
  };

  return (
    <div className="mt-5 border-t border-[#EAF0F6] pt-4">
      <p className="text-xs font-bold uppercase tracking-wider text-[#52616D] mb-3 flex items-center gap-2">
        <FaShareAlt className="text-[#176447]" /> Share this campaign
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={shareNative} className="rounded-full bg-[#12345A] px-3 py-2 text-xs font-bold text-white hover:bg-[#176447] transition">
          <FaShareAlt className="inline mr-1.5" /> Share
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#DCE5EC] px-3 py-2 text-xs font-bold text-[#176447] hover:bg-[#EAF5EF] transition">
          <FaWhatsapp className="inline mr-1.5" /> WhatsApp
        </a>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#DCE5EC] px-3 py-2 text-xs font-bold text-[#12345A] hover:bg-[#EAF0F6] transition">
          <FaFacebookF className="inline mr-1.5" /> Facebook
        </a>
        <button type="button" onClick={copyLink} className="rounded-full border border-[#DCE5EC] px-3 py-2 text-xs font-bold text-[#52616D] hover:bg-[#F4F7FA] transition">
          <FaLink className="inline mr-1.5" /> {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}

export default function Campaign() {
  const focusAreas = [
    {
      id: "education",
      shareSlug: "education",
      title: "Education for Every Child | शिक्षा",
      icon: <FaBook />,
      image: "/images/real/education-outdoor-class.webp",
      description:
        "Supporting access to learning, educational awareness and opportunities for children and young people. Activities will be planned around verified local needs, available resources and implementation capacity.",
      accent: "text-[#F7A814]",
    },
    {
      id: "digital-learning",
      shareSlug: "digital-learning",
      title: "Digital Experiential Learning | डिजिटल शिक्षा",
      icon: <FaLaptop />,
      image: "/images/real/computer-donation-clean-v2.webp",
      description:
        "Exploring appropriate digital and experiential learning, including demonstrations or shared-use technology where feasible. Buying VR equipment is not a prerequisite for the first pilot.",
      accent: "text-[#12345A]",
    },
    {
      id: "health",
      shareSlug: "health",
      title: "Health Awareness | स्वास्थ्य जागरूकता",
      icon: <FaStethoscope />,
      image: "/images/real/vision-health-camp.webp",
      description:
        "Community health information, awareness activities and health camps developed with suitable local support and responsible technical partners.",
      accent: "text-[#176447]",
    },
    {
      id: "women-empowerment",
      shareSlug: "women-empowerment",
      title: "Women Empowerment & Skill Development | महिला सशक्तिकरण",
      icon: <FaGraduationCap />,
      image: "/images/real/women_community_meeting.webp",
      description:
        "A proposed area for practical skill development, learning opportunities and community participation for women. Activities, training partners and budgets will be defined before launch.",
      accent: "text-[#176447]",
    },
    {
      id: "rural-development",
      shareSlug: "rural-development",
      title: "Rural Development | ग्रामीण विकास",
      icon: <FaHandsHelping />,
      image: "/images/real/sonauri-livelihood-training.webp",
      description:
        "Community-led initiatives based on local priorities, field assessment and available resources, with a focus on dignity, participation and access to opportunities.",
      accent: "text-[#12345A]",
    },
    {
      id: "environment",
      shareSlug: "environment",
      title: "Environment | पर्यावरण",
      icon: <FaSeedling />,
      image: "/images/real/tree_plantation.webp",
      description:
        "Promoting environmental awareness and responsible local participation in practical efforts for cleaner and greener communities.",
      accent: "text-[#176447]",
    },
    {
      id: "child-development",
      shareSlug: "child-development",
      title: "Child & Community Welfare | बाल एवं सामुदायिक कल्याण",
      icon: <FaUsers />,
      image: "/images/real/children-gathering.jpg",
      description:
        "Need-based community support and child-focused initiatives planned with appropriate safeguards, local coordination and verifiable records.",
      accent: "text-[#F7A814]",
    },
    {
      id: "direct-assistance",
      shareSlug: "direct-assistance",
      title: "Direct Assistance | प्रत्यक्ष सहायता",
      icon: <FaHeart />,
      image: "/images/real/service-without-asking.webp",
      description:
        "Responding to identified needs through responsible assistance. The nature and scale of support depend on field assessment and available resources.",
      accent: "text-[#F7A814]",
    },
  ];

  const proposalItems = [
    "Organisation profile and introduction",
    "Registration and applicable legal documents",
    "Evidence of previous activities and work",
    "Project need, problem statement and proposed solution",
    "Target beneficiaries and selection approach",
    "Activity calendar and implementation plan",
    "Item-wise project budget",
    "Measurable outputs and outcomes",
    "Monitoring and evaluation approach",
    "Financial reporting and utilisation report format",
  ];

  const records = [
    "Project Register",
    "Donation Register",
    "Expense Receipt Register",
    "Beneficiary Register",
    "Impact & Utilisation Report",
  ];

  const monthlyOptions = [
    { amount: "₹100", annual: "₹1,200" },
    { amount: "₹250", annual: "₹3,000" },
    { amount: "₹500", annual: "₹6,000" },
    { amount: "₹1,000", annual: "₹12,000" },
  ];

  const outreach = [
    ["Week 1 — Introduction", "Who we are, the issue being addressed and why the initiative matters."],
    ["Week 2 — The real need", "Verified information about the community, learners and available resources, with consent-based stories."],
    ["Week 3 — Support request", "Share the approved budget, contribution options and verified payment process."],
    ["Week 4 — Accountability", "Provide an accurate update on support received and expenditure, protecting personal information."],
    ["Week 5 — Follow-up", "Thank supporters personally, reach out to relevant networks and share progress."],
  ];

  const readiness = [
    "Verify the organisation's legal and financial documents, including current 12AB and 80G status.",
    "Select a suitable school or community location for the Rewa education pilot and obtain permission.",
    "Confirm actual beneficiaries and the delivery capacity of the field team.",
    "Prepare an item-wise budget supported by quotations or documented cost estimates.",
    "Verify institutional bank/UPI payment, receipt and donor-record arrangements.",
    "Prepare the campaign brief, outreach material and reporting process.",
    "Set up the five core project, donation, expense, beneficiary and utilisation records.",
  ];

  return (
    <section className="bg-white font-inria min-h-screen">
      <BannerHero
        image="/images/real/foundation-banner.webp"
        imageAlt="Swastik Srijan Foundation banner: rural children, the foundation name, its motto and registration badges — since 2013, 12AB, CSR-1, NITI Aayog, audited accounts"
        eyebrow="Registered Society • Since 2013 • Rewa, Madhya Pradesh"
        title="समाज के समग्र विकास की ओर"
        subtitle="Education, health, livelihoods, environment and community well-being"
        hindiSubtitle="शिक्षा • स्वास्थ्य • आजीविका • पर्यावरण • सामुदायिक कल्याण"
      />

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">Our approach</p>
          <h2 className="text-3xl lg:text-5xl font-serif font-bold text-[#12345A] mb-5">
            From community needs to measurable, responsible action
          </h2>
          <p className="text-[#40515E] leading-relaxed">
            Established in 2013, Swastik Srijan Foundation Samiti works with a broad social-development vision across India.
            Our approach is to begin with a manageable, evidence-based activity, understand its real cost and capacity,
            maintain proper records and expand only on the strength of documented experience. The organisation has so far
            relied on its own resources; no unverified funding, beneficiary or impact figures are presented here.
          </p>
        </div>
      </section>

      {/* Founder's early community accountability work and earlier education contribution */}
      <section id="community-accountability-history" className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-[#176447] font-bold tracking-widest uppercase text-xs mb-3">Our roots · Dadar, Rewa · From 2013</p>
            <h2 className="text-2xl md:text-4xl font-serif font-bold text-[#12345A] mb-4">जागरूकता से जवाबदेही तक — समुदाय के साथ बदलाव की पहल</h2>
            <p className="text-[#40515E] leading-relaxed">
              Swastik Srijan Foundation की सामाजिक पहल की जड़ें दादर, रीवा में स्थानीय समस्याओं को देखकर और लोगों से सीधे संवाद करने के अनुभवों में हैं। संस्था के संस्थापक द्वारा साझा स्मृतियों के अनुसार, 2013 से उन्होंने शिक्षा और सार्वजनिक सेवाओं में समयपालन, जिम्मेदारी तथा नागरिकों के प्रति जवाबदेही के विषय पर बच्चों, अभिभावकों और संबंधित कर्मचारियों से बातचीत शुरू की।
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <article className="rounded-3xl border border-[#DCE5EC] bg-[#F8FAFC] p-7">
              <p className="text-xs font-bold uppercase tracking-wider text-[#176447] mb-3">01 · शिक्षा के प्रति जागरूकता</p>
              <h3 className="text-xl font-bold text-[#12345A] mb-3">बच्चों की पढ़ाई और विद्यालय में नियमितता</h3>
              <p className="text-sm text-[#40515E] leading-relaxed">
                संस्थापक के अनुसार, उस समय कुछ दिनों में शिक्षक देर से विद्यालय पहुँचते थे। कभी बच्चे घर लौट जाते थे और कभी दोपहर तक विद्यालय के आसपास समय बिताते रहते थे। उन्होंने बच्चों को अपनी पढ़ाई के प्रति सजग रहने के लिए प्रेरित किया और शिक्षकों से सम्मानपूर्वक आग्रह किया कि वे समय पर आएँ और बच्चों की पढ़ाई को प्राथमिकता दें। इस मुद्दे पर कभी-कभी तीखी बातचीत और असहमति भी हुई; संस्थापक के परिवार तक शिकायतें पहुँचीं। उनका कहना था कि उद्देश्य विरोध करना नहीं, बल्कि बच्चों के भविष्य और विद्यालय की जिम्मेदारी की बात करना था।
              </p>
              <p className="text-sm text-[#52616D] leading-relaxed mt-3">
                संस्थापक की स्मृति के अनुसार, 2013 से शुरू हुई बातचीत और जागरूकता के बाद 2014, 2015 और लगभग 2016 तक स्थिति में धीरे-धीरे सुधार दिखाई दिया। यह उनका व्यक्तिगत अनुभव है; इसे किसी आधिकारिक निरीक्षण या सरकारी आँकड़े के रूप में प्रस्तुत नहीं किया जा रहा।
              </p>
            </article>
            <article className="rounded-3xl border border-[#DCE5EC] bg-[#F8FAFC] p-7">
              <p className="text-xs font-bold uppercase tracking-wider text-[#176447] mb-3">02 · सार्वजनिक पशु-चिकित्सा सेवा</p>
              <h3 className="text-xl font-bold text-[#12345A] mb-3">पशु-चिकित्सा सेवाओं में समयपालन की बात</h3>
              <p className="text-sm text-[#40515E] leading-relaxed">
                संस्थापक ने दादर क्षेत्र में पशुओं के उपचार से जुड़ी सरकारी पशु-चिकित्सा सेवा की उपलब्धता और समयपालन को लेकर भी चिंता व्यक्त की। उनके अनुसार, कई बार संबंधित डॉक्टर या कर्मचारी निर्धारित समय पर उपलब्ध नहीं मिलते थे, जबकि पशुपालकों को सेवा की आवश्यकता होती थी। उन्होंने बातचीत की, समय और जिम्मेदारी के विषय को उठाया तथा परिस्थितियों का रिकॉर्ड रखने के लिए कुछ तस्वीरें भी लीं। इस पर कर्मचारियों की ओर से उनके परिवार तक शिकायतें पहुँचने की बात भी उन्होंने साझा की।
              </p>
              <p className="text-sm text-[#52616D] leading-relaxed mt-3">
                उनका स्पष्ट आग्रह था कि सरकारी वेतन जनता के कर और सार्वजनिक धन से आता है, इसलिए जिस सेवा के लिए जिम्मेदारी दी गई है, वह ईमानदारी और समय पर उपलब्ध होनी चाहिए। इस विवरण को संस्थापक के अनुभव के रूप में रखा गया है; किसी कर्मचारी के विरुद्ध प्रमाणित अनुशासनात्मक निष्कर्ष के रूप में नहीं।
              </p>
            </article>
          </div>
          <div className="rounded-3xl bg-[#12345A] text-white p-7 md:p-9">
            <p className="text-[#F7C66B] text-xs font-bold uppercase tracking-widest mb-3">The principle that continues</p>
            <h3 className="text-2xl font-serif font-bold mb-3">विरोध नहीं — जिम्मेदारी, संवाद और जनहित</h3>
            <p className="text-white/90 leading-relaxed">
              इन शुरुआती अनुभवों ने संस्था की कार्य-दृष्टि को आकार दिया: बच्चों के अधिकार और शिक्षा के प्रति जागरूकता, सार्वजनिक सेवाओं के प्रति नागरिक संवाद, और सरकारी संसाधनों को जनता की अमानत मानते हुए जवाबदेही की अपेक्षा। आज भी हमारा प्रयास है कि समस्याओं को सम्मानजनक संवाद, स्थानीय सहभागिता, तथ्य-जाँच और रचनात्मक सहयोग के माध्यम से संबोधित किया जाए।
            </p>
          </div>
          <div className="rounded-3xl border border-[#DCE5EC] bg-white p-7 md:p-9">
            <div className="grid lg:grid-cols-[1fr_0.8fr] gap-8 items-center">
              <div>
                <p className="text-[#176447] font-bold tracking-widest uppercase text-xs mb-3">An earlier contribution · Education</p>
                <h3 className="text-2xl font-serif font-bold text-[#12345A] mb-4">शासकीय हाईस्कूल दादर को कंप्यूटर एवं प्रिंटर सहयोग</h3>
                <p className="text-[#40515E] leading-relaxed mb-3">
                  उपलब्ध पुराने समाचार-कतरन के अनुसार, Swastik Srijan Foundation ने जिला रीवा के शासकीय हाईस्कूल दादर को एक कंप्यूटर सेट और प्रिंटर भेंट किया था। समाचार में यह सहयोग गाँव दादर के स्वर्गीय रामप्रताप पाण्डेय और स्वर्गीय सत्यनारायण पाण्डेय की स्मृति में दिए जाने का उल्लेख करता है। समाचार में संस्था के अध्यक्ष Ramesh Pandey का भी उल्लेख है।
                </p>
                <p className="text-sm text-[#52616D] leading-relaxed">
                  समाचार-कतरन से विद्यालय का नाम और कंप्यूटर-प्रिंटर सहयोग पुष्ट होता है। कतरन में प्रकाशन की सटीक तारीख स्पष्ट नहीं है, इसलिए यहाँ कोई निश्चित वर्ष नहीं दिया गया है। 98% या 95% परीक्षा-परिणाम का दावा इस कतरन से प्रमाणित नहीं होता, इसलिए उसे उपलब्धि के रूप में प्रकाशित नहीं किया जा रहा।
                </p>
                <figure className="mt-6 overflow-hidden rounded-2xl border border-[#DCE5EC] bg-[#F4F7FA]">
                  <img
                    src="/images/real/news_media_1.webp"
                    alt="शासकीय हाईस्कूल दादर को कंप्यूटर एवं प्रिंटर सहयोग से संबंधित पुरानी समाचार-कतरन"
                    loading="lazy"
                    className="w-full max-h-[520px] object-contain bg-white"
                  />
                  <figcaption className="px-4 py-3 text-xs leading-relaxed text-[#52616D]">
                    अभिलेख में उपलब्ध समाचार-कतरन — शासकीय हाईस्कूल दादर को कंप्यूटर एवं प्रिंटर सहयोग।
                  </figcaption>
                </figure>
              </div>
              <div className="rounded-2xl bg-[#F4F7FA] border border-[#E1E9EF] p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#176447] mb-3">Historical record</p>
                <ul className="space-y-3 text-sm text-[#40515E]">
                  <li><strong className="text-[#12345A]">विद्यालय:</strong> शासकीय हाईस्कूल दादर, रीवा</li>
                  <li><strong className="text-[#12345A]">सहयोग:</strong> एक कंप्यूटर सेट और प्रिंटर</li>
                  <li><strong className="text-[#12345A]">समर्पण:</strong> स्व. रामप्रताप पाण्डेय एवं स्व. सत्यनारायण पाण्डेय की स्मृति में</li>
                  <li><strong className="text-[#12345A]">स्रोत:</strong> संस्था के अभिलेख में उपलब्ध पुरानी समाचार-कतरन</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Areas of work */}
      <section id="work-areas" className="bg-[#F4F7FA] py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">Our work areas</p>
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#12345A] mb-4">
              Connected areas of social development
            </h2>
            <p className="text-[#40515E] leading-relaxed">
              These are the Foundation's work areas and programme-development priorities. Each activity will be taken up
              according to verified need, permissions, available resources, partnerships and implementation capacity.
              Listing an area does not mean that a funded project is currently active there.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {focusAreas.map((area, idx) => (
              <motion.article
                key={area.id}
                id={area.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                className="bg-white rounded-3xl overflow-hidden border border-[#E1E9EF] shadow-sm flex flex-col"
              >
                <div className="h-44 overflow-hidden relative">
                  <img src={area.image} alt={area.title} loading="lazy" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12345A]/55 to-transparent" />
                  <div className="absolute bottom-4 left-4 rounded-xl bg-white p-3 shadow">
                    <span className={`text-xl ${area.accent}`}>{area.icon}</span>
                  </div>
                </div>
                <div className="p-6 flex-grow">
                  <h3 className="text-lg font-bold text-[#12345A] mb-3">{area.title}</h3>
                  <p className="text-sm text-[#52616D] leading-relaxed">{area.description}</p>
                  <DonationCTA compact title="Support this cause" />
                  <Link to="/Contact" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#176447] hover:text-[#12345A]">
                    Discuss this work area <FaArrowRight />
                  </Link>
                  <CampaignShare title={area.title} description={area.description} slug={area.shareSlug} />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Priority education pilot */}
      <section id="education-pilot" className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div>
            <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">Main public campaign · Preparation phase</p>
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#12345A] mb-5">
              Education for Every Child — Learning Without Barriers
            </h2>
            <p className="text-[#40515E] leading-relaxed mb-5">
              The proposed programme combines foundational education support with digital and experiential learning. The first local assessment area is Dadar village, Dadar Gram Panchayat, Huzur tehsil, Post Rahat BO, Rewa district, Madhya Pradesh 486446, where SSF will first verify operational government schools and consult nearby communities. School participation, written permissions, learner needs and delivery capacity are not yet confirmed. No project-specific public fundraising amount is being requested at this preparation stage; an appeal will open only after the need, beneficiaries, item-wise budget, permissions and payment/receipt process are verified.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              <span className="rounded-full bg-[#F4F7FA] border border-[#DCE5EC] px-4 py-2 text-sm text-[#12345A]">
                Proposed duration: 3 months
              </span>
              <span className="rounded-full bg-[#F4F7FA] border border-[#DCE5EC] px-4 py-2 text-sm text-[#12345A]">
                Proposed initial group: 25–50 students
              </span>
              <span className="rounded-full bg-[#F4F7FA] border border-[#DCE5EC] px-4 py-2 text-sm text-[#12345A]">
                Proposed location: Rewa, Madhya Pradesh
              </span>
            </div>
            <DonationCTA title="Support the Dadar-first education initiative" />
            <CampaignShare title="Education for Every Child — Learning Without Barriers" description="Proposed education and digital learning pilot beginning with local assessment in Gram Dadar, Post Rahat, Rewa; school permissions, needs, budget and delivery capacity remain to be verified." slug="education-pilot" />
            <p className="text-sm text-[#52616D] leading-relaxed">
              These are planning parameters, not confirmed enrolment or an active funded project. The final age group,
              learner count and location will be set after local assessment and permission.
            </p>
          </div>
          <div className="bg-[#F4F7FA] rounded-3xl p-8 lg:p-10">
            <h3 className="text-xl font-bold text-[#12345A] mb-5">Pilot activities under consideration</h3>
            <ul className="space-y-4 text-sm text-[#40515E]">
              {[
                "Identify learners' actual needs in reading, mathematics and foundational subjects.",
                "Provide regular teaching and learning support.",
                "Arrange books, notebooks and essential learning materials.",
                "Use suitable digital resources or shared technology where available.",
                "Explore a digital/VR demonstration through access or a technology partner, if feasible.",
                "Record starting and end-line learning progress and gather feedback from families and the school.",
                "Prepare monthly progress updates and a final project report.",
              ].map((item) => (
                <li key={item} className="flex gap-3"><span className="text-[#176447] font-bold">✓</span><span>{item}</span></li>
              ))}
            </ul>
            <p className="text-xs text-[#52616D] mt-6 border-t border-[#DCE5EC] pt-5">
              VR equipment purchase is not a mandatory first-stage cost. Feasibility will first be explored through existing
              resources, shared access or a technical partnership.
            </p>
          </div>
        </div>
      </section>

      {/* Budget principles */}
      <section className="bg-[#F4F7FA] py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-9">
            <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">Budget discipline</p>
            <h2 className="text-3xl font-serif font-bold text-[#12345A] mb-4">A real budget before a fundraising target</h2>
            <p className="text-[#52616D] leading-relaxed">
              No arbitrary project target or cost-per-beneficiary figure will be published. Every budget line must have a
              quotation, documented rate or other reasonable cost basis.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              ["Learning materials", "Books, notebooks and teaching resources"],
              ["Teachers / trainers", "Actual and documented honorarium"],
              ["Digital learning", "Equipment access or rental, internet and content"],
              ["Travel", "Field visits and local transport"],
              ["Assessment", "Baseline and end-line learning checks"],
              ["Documentation", "Reports, photography and records"],
              ["Administration", "Reasonable and permitted project-related costs"],
            ].map(([heading, detail]) => (
              <div key={heading} className="bg-white rounded-2xl p-5 border border-[#E1E9EF]">
                <h3 className="font-bold text-[#12345A] mb-2">{heading}</h3>
                <p className="text-sm text-[#52616D]">{detail}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-[#12345A] font-bold mt-8">
            Total project budget = Direct project costs + Appropriate project administration costs
          </p>
          <p className="text-center text-sm text-[#52616D] mt-2">
            Cost per learner = Total approved project budget ÷ Actual confirmed learner count
          </p>
        </div>
      </section>

      {/* Public-facing project readiness and progress tracker */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto rounded-3xl border border-[#DCE5EC] bg-white shadow-sm overflow-hidden">
          <div className="bg-[#12345A] text-white px-7 py-7 md:px-10">
            <p className="text-[#F7C66B] text-xs font-bold tracking-[0.18em] uppercase mb-2">Project status · Public update</p>
            <h2 className="text-2xl md:text-3xl font-serif font-bold">A transparent starting point</h2>
            <p className="text-sm text-white/80 mt-2 max-w-3xl">We will publish financial and beneficiary progress only when it is supported by verified records. No fundraising target or impact number is being guessed.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#E1E9EF]">
            {[
              ["Education pilot", "Proposed · Dadar GP, Huzur, Rewa (PIN 486446)"],
              ["School verification & permissions", "Pending local visits and written approval"],
              ["Item-wise budget", "Being prepared from actual costs and quotations"],
              ["Funding / impact figures", "Not published until verified"],
            ].map(([label, value]) => (
              <div key={label} className="bg-[#F8FAFC] p-6">
                <p className="text-xs font-bold uppercase tracking-wide text-[#176447] mb-2">{label}</p>
                <p className="text-sm font-semibold text-[#12345A] leading-relaxed">{value}</p>
              </div>
            ))}
          </div>
          <div className="px-7 py-6 md:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-[#52616D] max-w-2xl">The first project-specific target will be published after local assessment, permissions, confirmed delivery capacity and a documented budget are complete.</p>
            <Link to="/DonateAndSupport" className="shrink-0 inline-flex items-center justify-center rounded-full bg-[#F7A814] px-6 py-3 font-extrabold text-[#12345A] hover:bg-[#ffd078] transition">Explore domestic support <FaArrowRight className="ml-2" /></Link>
          </div>
        </div>
      </section>

      {/* Three routes */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">Engagement routes</p>
          <h2 className="text-3xl lg:text-5xl font-serif font-bold text-[#12345A] mb-4">Three separate ways to engage</h2>
          <p className="text-[#52616D]">Public donations, monthly support and institutional partnerships are handled separately, with project-wise accounting.</p>
        </div>
        <div className="mb-10 rounded-3xl border border-[#D9E5EC] bg-[#F5F8FB] p-7 md:p-9">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#176447] mb-2">Long-term national vision</p>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#12345A]">Bharat Vikas Model</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#52616D]">Explore SSF’s proposed integrated vision connecting education, skills, science, agriculture, health, environment, research and community development. It is a long-term concept under development—not a currently operational or funded campus.</p>
            </div>
            <Link to="/BharatVikasModel" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#12345A] px-6 py-3 font-extrabold text-white hover:bg-[#176447] transition">Explore Bharat Vikas Model <FaArrowRight className="ml-2" /></Link>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          <article id="public-support" className="rounded-3xl border border-[#E1E9EF] p-8 flex flex-col">
            <FaHandsHelping className="text-3xl text-[#B87500] mb-5" />
            <h3 className="text-xl font-bold text-[#12345A] mb-3">Public Fundraising</h3>
            <p className="text-sm text-[#52616D] leading-relaxed flex-grow mb-6">
              Domestic support from individuals, families, friends, previous contacts and the wider community may be discussed through verified institutional channels. At present, this is general organisational-support information, not a project-specific appeal for the Dadar education pilot. The pilot’s public fundraising request will be published only after written permission, local assessment, an item-wise budget and payment/receipt checks are complete.
            </p>
            <Link to="/DonateAndSupport" className="inline-flex items-center gap-2 text-[#176447] font-bold">
              View support information <FaArrowRight />
            </Link>
            <DonationCTA compact title="Make a voluntary contribution" />
            <CampaignShare title="Public Fundraising — Domestic Support" description="Learn about SSF and verified ways to support its proposed social-impact work in India. Contributions are subject to verified project details and payment arrangements." slug="public-support" />
          </article>
          <article id="monthly-giving" className="rounded-3xl border border-[#E1E9EF] p-8 flex flex-col">
            <FaCalendarAlt className="text-3xl text-[#12345A] mb-5" />
            <h3 className="text-xl font-bold text-[#12345A] mb-3">SSF Monthly Giving Circle</h3>
            <p className="text-sm text-[#52616D] leading-relaxed mb-5">
              A proposed community of people who choose to support the Foundation regularly according to their means.
              The amounts below are optional examples, not a promise of impact or a guaranteed service.
            </p>
            <div className="space-y-2 mb-6 flex-grow">
              {monthlyOptions.map((option) => (
                <div key={option.amount} className="flex justify-between text-sm border-b border-[#EAF0F6] pb-2">
                  <span className="font-bold text-[#12345A]">{option.amount} / month</span>
                  <span className="text-[#52616D]">{option.annual} / 12 months</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#52616D] mb-5">
              The programme requires clear monthly consent, receipts, an easy stop option, quarterly activity updates and
              an annual contribution statement. Recurring payment tools will be used only after their costs and terms are checked.
            </p>
            <Link to="/Contact" className="inline-flex items-center gap-2 text-[#176447] font-bold">
              Discuss monthly support <FaArrowRight />
            </Link>
            <DonationCTA compact title="Give a one-time contribution" />
            <CampaignShare title="SSF Monthly Giving Circle" description="An optional proposed monthly giving community. Contributions are voluntary and subject to clear consent, receipts and transparent updates." slug="monthly-giving" />
          </article>
          <article id="csr-partnership" className="rounded-3xl border border-[#E1E9EF] p-8 flex flex-col">
            <FaBuilding className="text-3xl text-[#176447] mb-5" />
            <h3 className="text-xl font-bold text-[#12345A] mb-3">CSR & Institutional Partnerships</h3>
            <p className="text-sm text-[#52616D] leading-relaxed flex-grow mb-6">
              Companies, foundations, educational institutions and other organisations may contact SSF for an institutional
              introduction and initial partnership discussion. Any CSR proposal or funding request is subject to legal
              eligibility, due diligence and project readiness.
            </p>
            <Link to="/Contact" className="inline-flex items-center gap-2 text-[#176447] font-bold">
              Start an institutional discussion <FaArrowRight />
            </Link>
            <CampaignShare title="CSR & Institutional Partnership Discussion" description="An institutional introduction and preliminary discussion only. CSR implementing-agency eligibility and all legal requirements must be verified before any CSR funding request." slug="csr-partnership" />
          </article>
        </div>
        <p className="text-xs text-[#52616D] text-center mt-7">
          Public contributions and institutional/CSR funds will be recorded separately and used only for their stated,
          approved project purposes. Personal bank accounts will not be used to receive donations.
        </p>
      </section>

      {/* CSR dossier */}
      <section className="bg-[#12345A] text-white py-20 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.9fr_1.1fr] gap-12">
          <div>
            <p className="text-[#F7C66B] font-bold tracking-widest uppercase text-sm mb-3">Institutional engagement</p>
            <h2 className="text-3xl lg:text-4xl font-serif font-bold mb-5">A structured project proposal process</h2>
            <p className="text-[#EAF0F6] leading-relaxed mb-6">
              CSR proposals are not general donation appeals. A company should be able to review the organisation,
              project need, implementation plan, budget, outcomes and reporting arrangements.
            </p>
            <p className="text-sm text-[#D6E0E9] leading-relaxed">
              CSR-1 registration alone does not establish implementing-agency eligibility. Applicable requirements,
              including the actual final status and validity of 12A and 80G approvals, relevant experience in similar
              activities and other legal conditions, must be verified. Until eligibility is established, SSF's company
              outreach is limited to institutional introduction and partnership discussion; it will not claim eligibility
              or seek CSR funding as an eligible implementing agency.
            </p>
          </div>
          <div className="bg-white text-[#12345A] rounded-3xl p-8 lg:p-10">
            <div className="flex items-center gap-3 mb-6">
              <FaFileAlt className="text-[#176447] text-2xl" />
              <h3 className="text-xl font-bold">Project proposal dossier</h3>
            </div>
            <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-sm text-[#40515E]">
              {proposalItems.map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="font-bold text-[#176447] tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Accountability and records */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <FaClipboardCheck className="text-3xl text-[#176447] mx-auto mb-4" />
            <h2 className="text-3xl font-serif font-bold text-[#12345A] mb-4">Transparency is part of every campaign</h2>
            <p className="text-[#52616D] leading-relaxed">
              The Foundation's responsibility is not only to receive support, but to document its receipt, authorised use,
              beneficiaries and results. Updates should be supported by records and protect the privacy and dignity of people served.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {records.map((record, index) => (
              <div key={record} className="rounded-2xl bg-[#F4F7FA] border border-[#E1E9EF] p-5 text-center">
                <span className="text-[#176447] font-bold text-sm">0{index + 1}</span>
                <h3 className="font-bold text-[#12345A] mt-2">{record}</h3>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/RegistrationDetails" className="rounded-full border border-[#DCE5EC] px-5 py-2.5 text-sm font-bold text-[#12345A] hover:bg-[#F4F7FA]">Registration & Compliance</Link>
            <Link to="/DevelopmentImpact" className="rounded-full border border-[#DCE5EC] px-5 py-2.5 text-sm font-bold text-[#12345A] hover:bg-[#F4F7FA]">Impact & Transparency</Link>
            <Link to="/DonationRefundPolicy" className="rounded-full border border-[#DCE5EC] px-5 py-2.5 text-sm font-bold text-[#12345A] hover:bg-[#F4F7FA]">Donation & Refund Policy</Link>
          </div>
          <div className="grid md:grid-cols-2 gap-8 mt-10">
            <div className="border border-[#E1E9EF] rounded-2xl p-6">
              <h3 className="font-bold text-[#12345A] mb-3">Documents to keep verified</h3>
              <p className="text-sm text-[#52616D] leading-relaxed">
                Society registration certificate, PAN, institutional bank details, NGO Darpan information, CSR-1 certificate,
                12AB order and validity, final 80G order and validity, audit reports, annual activity reports, governing-body
                details, project budgets and bank/payment records.
              </p>
            </div>
            <div className="border border-[#E1E9EF] rounded-2xl p-6">
              <h3 className="font-bold text-[#12345A] mb-3">Responsible legal and financial practice</h3>
              <p className="text-sm text-[#52616D] leading-relaxed">
                No tax-deduction claim will be made without verifying the applicable approval and its validity. Foreign
                contributions are not being solicited or accepted; they will not be accepted without the required FCRA
                registration or project-specific prior permission, as applicable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Outreach calendar */}
      <section className="bg-[#F4F7FA] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <h2 className="text-3xl font-serif font-bold text-[#12345A] mb-4">A thoughtful five-week outreach cycle</h2>
            <p className="text-[#52616D]">Personal communication and real updates matter more than repeating the same donation appeal every day.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            {outreach.map(([heading, detail]) => (
              <div key={heading} className="bg-white rounded-2xl p-5 border border-[#E1E9EF]">
                <h3 className="font-bold text-[#12345A] mb-3">{heading}</h3>
                <p className="text-sm text-[#52616D] leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 bg-white rounded-2xl p-6 border border-[#E1E9EF]">
            <h3 className="font-bold text-[#12345A] mb-3">Communication channels</h3>
            <p className="text-sm text-[#52616D] leading-relaxed">
              WhatsApp for personal appeals and updates; Facebook for campaign stories and verified activities; Instagram
              for short videos and field stories; LinkedIn for institutional introductions; email for structured proposals
              and follow-ups; the website as the permanent information centre; and direct contact through existing networks.
            </p>
          </div>
        </div>
      </section>

      {/* 90-day plan and measurement */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <p className="text-[#176447] font-bold tracking-widest uppercase text-sm mb-3">Implementation roadmap</p>
          <h2 className="text-3xl font-serif font-bold text-[#12345A]">The first 90 days: prepare, test, learn and report</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {[
            ["Days 1–15 · Readiness", "Verify documents; identify the Rewa pilot location; obtain school/community permission; confirm learners; prepare the real budget."],
            ["Days 16–30 · Infrastructure", "Prepare the permanent campaign information, verified payment and receipt process, campaign brief, social content and donor records."],
            ["Days 31–45 · First outreach", "Contact existing networks personally, send structured emails, use WhatsApp updates and introduce SSF to relevant institutions on LinkedIn."],
            ["Days 46–75 · Activity and updates", "Engage supporters, share genuine updates, implement only within an approved budget and record beneficiary progress."],
            ["Days 76–90 · Review", "Prepare income and expenditure details, learning progress, donor report, gap analysis and a decision on the next phase."],
          ].map(([heading, detail]) => (
            <div key={heading} className="rounded-2xl border border-[#E1E9EF] p-6">
              <h3 className="font-bold text-[#12345A] mb-2">{heading}</h3>
              <p className="text-sm text-[#52616D] leading-relaxed">{detail}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-[#F4F7FA] p-8">
          <h3 className="text-xl font-bold text-[#12345A] mb-5">How progress will be measured</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-[#52616D]">
            {[
              ["Donor reach", "People actually reached"],
              ["Donor conversion", "People who contributed"],
              ["First-time and repeat donors", "New and returning supporters"],
              ["Fund utilisation", "Funds used for approved purposes"],
              ["Beneficiary outcomes", "Learner progress and other project results"],
              ["Reporting", "Reports completed on time"],
            ].map(([heading, detail]) => (
              <div key={heading}><strong className="block text-[#12345A] mb-1">{heading}</strong>{detail}</div>
            ))}
          </div>
          <p className="text-xs text-[#52616D] mt-6">
            Fundraising totals alone will not define success. No donation amount, number of donors or project outcome is guaranteed.
          </p>
        </div>
      </section>

      {/* Long-term vision kept separate */}
      <section className="bg-[#12345A] text-white py-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-[#F7C66B] font-bold tracking-widest uppercase text-sm mb-3">Long-term vision · Exploratory</p>
          <h2 className="text-3xl lg:text-4xl font-serif font-bold mb-5">A future-ready integrated residential school and learning campus</h2>
          <p className="text-[#EAF0F6] leading-relaxed max-w-4xl mx-auto">
            The broader vision discussed for a full modern residential school (Integrated Residential School) and learning campus remains a separate, long-term exploratory concept. It may include learning spaces, residential facilities, a library, digital learning, science and computer facilities, sports, skills and community development. This is not an approved construction project or a current fundraising appeal. Land, permissions, a detailed project report, capital and operating budgets, child-safeguarding systems, staffing and a sustainable operating model must first be established.
          </p>
        </div>
      </section>

      {/* Readiness and final CTA */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-9">
            <h2 className="text-3xl font-serif font-bold text-[#12345A] mb-4">SSF Fundraising Readiness Checklist</h2>
            <p className="text-[#52616D]">These steps guide preparation before a project-specific campaign is activated.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {readiness.map((item, index) => (
              <div key={item} className="flex gap-3 rounded-xl bg-[#F4F7FA] p-4">
                <span className="font-bold text-[#176447]">{index + 1}.</span>
                <p className="text-sm text-[#40515E]">{item}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <h2 className="text-2xl lg:text-3xl font-serif font-bold text-[#12345A] mb-4">Be part of responsible social change</h2>
            <p className="text-[#52616D] max-w-2xl mx-auto mb-7">
              To learn about the Foundation, discuss monthly support, volunteer or begin an institutional conversation,
              please contact the team. Project-specific contributions will be invited only when the project, budget and
              payment arrangements are verified.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/DonateAndSupport" className="inline-flex justify-center items-center gap-2 rounded-xl bg-[#F7A814] text-[#12345A] font-bold px-7 py-4">
                Explore Domestic Support <FaArrowRight />
              </Link>
              <Link to="/Contact" className="inline-flex justify-center items-center gap-2 rounded-xl bg-[#176447] text-white font-bold px-7 py-4">
                Contact SSF <FaArrowRight />
              </Link>
              <Link to="/Volunteer" className="inline-flex justify-center items-center gap-2 rounded-xl border border-[#12345A] text-[#12345A] font-bold px-7 py-4">
                Volunteer with us <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}
