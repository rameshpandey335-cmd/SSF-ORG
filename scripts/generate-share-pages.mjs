import fs from 'node:fs';
import path from 'node:path';
import { JOIN_ROLES, findGroup } from '../src/data/joinRoles.js';
import { SEO_FAQS } from '../src/data/seoFaqs.js';
import { buildShareCard } from './lib/share-card.mjs';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  throw new Error('dist/index.html not found. Run vite build before generating share pages.');
}

const site = 'https://swastiksrijan.org';
const NOINDEX_ROUTES = new Set([
  '/MembershipHardcopy',
  '/VolunteerHardcopy',
  '/Share/Team',
  '/Share/Initiatives',
  '/Share/Campaign',
  '/Share/Contact',
]);
// Social previews cache by URL, and some crawlers drop query strings, so the
// artwork lives under a dated filename. New artwork means a new file name.
const homeImage = '/images/og-home-2026-12b.jpg';

const pages = {
  '/Organization': ['Our Organisation | Swastik Srijan Foundation', 'How Swastik Srijan Foundation Samiti is organised and the approach behind its education, health, livelihood and community work in Rewa.', '/images/real/foundation_banner.jpg'],
  '/Stories': ['Voices of Transformation | SSF Stories', 'Accounts from students, women, farmers and volunteers who work with Swastik Srijan Foundation in Rewa and across Madhya Pradesh.', '/images/real/community-education-meeting.jpg'],
  '/SocialEnterprises': ['Social Enterprises & Livelihoods | SSF', 'Long-term sustainability through social enterprise: livelihood models, skill-based work and community-owned activity supported by SSF.', '/images/real/women_empowerment_tailoring.jpg'],
  '/SustainableDevelopment': ['Sustainable Development Programmes | SSF', 'Environment, rural development and long-term sustainability programmes run by Swastik Srijan Foundation since 2013.', '/images/real/foundation_banner.jpg'],
  '/ComplaintGrievance': ['Complaint & Grievance Redressal | SSF', 'Raise a concern about SSF services, programmes, representatives or donations. Every complaint gets a reference number for tracking.', '/images/real/foundation_banner.jpg'],
  '/LegalPolicies': ['Legal Policies | SSF', 'Registration, statutory documents and the legal commitments of Swastik Srijan Foundation Samiti in one place.', '/images/real/foundation_banner.jpg'],
  '/MemorandumAndRules': ['Memorandum and Rules | SSF', 'The registered identity, objectives and rules of Swastik Srijan Foundation Samiti under the Madhya Pradesh Societies Registration Act, 1973.', '/images/real/foundation_banner.jpg'],
  '/FundingPartnerships': ['Funding, CSR and Partnerships | SSF', 'Partner with SSF through institutional introductions and exploratory collaboration. CSR-1 is on record; final 12AB status and CSR implementing-agency eligibility require verification.', '/images/real/foundation_banner.jpg'],
  '/DonateAndSupport': ['Support Our Mission | SSF', 'Every form of support counts: donation, CSR, machinery, equipment, raw material, space, vehicles, training or market access.', '/images/real/foundation_banner.jpg'],
  '/Join': ['Join the Movement | SSF', 'Find your place in Swastik Srijan Foundation: volunteer, intern, member, CSR partner or supporter.', '/images/uploads/members-group.jpg'],
  '/DevelopmentImpact': ['Impact, Transparency and Reports | SSF', 'Programme outcomes, audited accounts and published reports of Swastik Srijan Foundation.', '/images/real/foundation_banner.jpg'],
  '/PartnerOutreach': ['Donor and CSR Outreach Desk | SSF', 'Material for CSR teams, donors and institutions: what SSF does, what a project needs and how to start a discussion.', '/images/real/foundation_banner.jpg'],
  '/SSFNationalAcademy': ['SSF National Academy | Swastik Srijan Foundation', 'Training and learning programmes run by Swastik Srijan Foundation for youth, women and community groups.', '/images/og-academy-2026-12.jpg'],
  '/institutional-dna': ['Institutional DNA | SSF', 'The founding values of Swastik Srijan Foundation: identity, guidance, responsibility and service to society.', '/images/real/foundation_banner.jpg'],
  '/LearningCertificateVerify': ['Certificate Verification | SSF Learning Hub', 'Verify a certificate issued by the SSF Learning Hub using the certificate ID.', '/images/og-academy-2026-12.jpg'],
  '/MembershipHardcopy': ['Membership Application Form (Print) | SSF', 'Printable membership application form of Swastik Srijan Foundation Samiti, as per rules 5 to 9.', '/images/real/foundation_banner.jpg'],
  '/VolunteerHardcopy': ['Volunteer Registration Form (Print) | SSF', 'Printable volunteer registration form of Swastik Srijan Foundation Samiti.', '/images/real/foundation_banner.jpg'],
  '/': ['Swastik Srijan Foundation | A Pan-India Social Development Organization | Since 2013', 'Empowering Lives Across India — Swastik Srijan Foundation, a pan-India social development organization working since 2013 across education, health and skills.', homeImage],
  // Fresh URL for sharing the home page: "/" keeps whatever card a platform
  // scraped first, this one renders the same tags and stays canonical to "/".
  '/home': ['Swastik Srijan Foundation | A Pan-India Social Development Organization | Since 2013', 'Empowering Lives Across India — Swastik Srijan Foundation, a pan-India social development organization working since 2013 across education, health and skills.', homeImage, null, { canonical: '/' }],
  '/Founder': ['Mr. Ramesh Pandey — Founder & President | SSF', 'Full founder profile of Mr. Ramesh Pandey, Founder & President of Swastik Srijan Foundation Samiti (SSF): biography, leadership philosophy, vision and personal belief.', '/Teams_Images/founder-ramesh-pandey.jpg?v=1'],
  '/About': ['About Swastik Srijan Foundation | Our Mission & Vision', 'Learn about Swastik Srijan Foundation Samiti and its work in education, health and community empowerment across India since 2013.', '/images/og-about-2026-12b.jpg'],
  '/Mission': ['Mission & Vision | Swastik Srijan Foundation', 'Discover our mission to empower communities through education, health, livelihood development and sustainable social change.', '/images/uploads/mission_vision.jpeg'],
  '/Vision': ['Our Vision | Swastik Srijan Foundation', 'Our vision for a nation built on service, truth, dedication and sustainable community development.', '/images/uploads/vision-mission-goals.jpg'],
  '/Objectives': ['Objectives | Swastik Srijan Foundation', 'Explore the objectives and areas of work of Swastik Srijan Foundation across education, health, livelihoods, women empowerment, environment and social welfare.', '/images/uploads/objective-hero-v2.png'],
  '/Team': ['Our Team & Leadership | Swastik Srijan Foundation', 'Meet the leadership and team behind Swastik Srijan Foundation and our commitment to accountable social development.', '/images/og-team-2026-12.jpg'],
  // Readable alias of /Team for sharing. /Team stays canonical, so search
  // engines keep indexing one page while a fresh URL can still preview the card.
  '/Our-Team': ['Our Team & Leadership | Swastik Srijan Foundation', 'Meet the leadership and team behind Swastik Srijan Foundation and our commitment to accountable social development.', '/images/og-team-2026-12.jpg', null, { canonical: '/Team' }],
  // Share-only twin of /Team. Platforms cache a preview per URL for days, so a
  // link that has already been scraped keeps its old card; this fresh URL
  // renders the same card and forwards the visitor to the real page.
  '/Share/Team': ['Our Team & Leadership | Swastik Srijan Foundation', 'Meet the leadership and team behind Swastik Srijan Foundation and our commitment to accountable social development.', '/images/og-team-2026-12.jpg', '/Team'],
  // Share twins of the pages whose preview artwork changed. Platforms keep a
  // scraped card for days, so a fresh URL shows the new picture and forwards the
  // visitor to the real page.
  '/Share/Initiatives': ['Our Initiatives & Impact | Swastik Srijan Foundation', 'Explore Swastik Srijan Foundation initiatives across education, health awareness, skills, women empowerment, environment, rural development and social awareness.', '/images/og-initiatives-2026-12c.jpg', '/OurInitiatives'],
  '/Share/Campaign': ['Education for Every Child — Learning Without Barriers | Swastik Srijan Foundation Samiti', 'SSF’s priority public campaign is in preparation. The Rewa pilot will invite project-specific public support only after local permission, beneficiary assessment, item-wise budget and payment/receipt checks are complete.', '/images/og-campaign-2026-12c.jpg', '/Campaign'],
  '/Share/Contact': ['Contact Us | Swastik Srijan Foundation', 'Call +91 97183 46691 or email info@swastiksrijan.org. Registered office: Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh 486446, India.', '/images/og-contact-2026-12c.jpg', '/Contact'],
  '/Journey': ['Our Journey Since 2013 | Swastik Srijan Foundation', 'Explore the journey, milestones and social initiatives of Swastik Srijan Foundation since its establishment in 2013.', '/images/real/journey-seeds.jpg'],
  '/Humanity&Truth': ['Humanity & Truth | Swastik Srijan Foundation', 'Read the values and public-interest philosophy that guide Swastik Srijan Foundation in service, integrity and community development.', '/images/real/mural_humanity_first.jpg'],
  '/Impact': ['Impact Stories & Results | Swastik Srijan Foundation', 'See the impact created through education, health initiatives, livelihoods, women empowerment and rural community development.', '/images/real/community-education-meeting.jpg?v=20260913'],
  '/OurInitiatives': ['Our Initiatives & Impact | Swastik Srijan Foundation', 'Explore Swastik Srijan Foundation initiatives across education, health awareness, skills, women empowerment, environment, rural development and social awareness.', '/images/og-initiatives-2026-12c.jpg'],
  '/GetInvolved': ['Join Us | Get Involved With Swastik Srijan Foundation', 'Volunteer, become a member, donate, support our mission or partner with us for social impact.', '/images/uploads/get-involved-banner.jpg'],
  '/Signup': ['Create an SSF Account | Swastik Srijan Foundation', 'Create your SSF account to apply for membership, volunteer work or internship and to track your application status.', '/images/uploads/members-group.jpg'],
  '/JoinUs': ['Join SSF | Create Your Swastik Srijan Foundation Account', 'Create your account as a Member, Volunteer, Leadership member, Intern, Donor or Partner of Swastik Srijan Foundation and get your digital ID card and certificates.', '/images/join-ssf-share.png'],
  '/Volunteer': ['Volunteer With Us | Swastik Srijan Foundation', 'Become a volunteer and contribute your time and skills to create meaningful social change.', '/images/og-volunteer-2026-12.jpg'],
  '/Internship': ['Internship Programs | Swastik Srijan Foundation', 'Gain hands-on experience while contributing to meaningful social impact work.', '/images/ssf-youth-career.png'],
  '/NGO-in-Rewa': ['NGO in Rewa, Madhya Pradesh | Swastik Srijan Foundation', 'NGO in Rewa, Madhya Pradesh: registered society since 2013 (Reg. No. 05/22/03/11448/13). Education, health, skills, women and child development, environment.', '/images/real/foundation_banner.jpg'],
  '/NGO-in-Madhya-Pradesh': ['NGO in Madhya Pradesh | Swastik Srijan Foundation', 'NGO working across Madhya Pradesh: Rewa, Satna, Sidhi, Singrauli, Maihar and Mauganj. Registered society with NGO Darpan and CSR-1 records; final 12AB status and CSR eligibility require verification. How a district project starts.', '/images/real/foundation_banner.jpg'],
  '/Donate-NGO-Madhya-Pradesh': ['Donate to an NGO in Madhya Pradesh | Swastik Srijan Foundation', 'Support a registered NGO in Madhya Pradesh (Reg. No. 05/22/03/11448/13). NGO Darpan and CSR-1 records are on file; confirm current tax approval status before claiming any deduction.', '/images/uploads/donate-hero.jpg'],
  '/financial-literacy/register': ['Financial Literacy Training Registration | SSF', 'Register for financial literacy training: budgeting, savings, digital payments, safe borrowing and complaint remedies for families and self-help groups.', '/images/real/community-education-meeting.jpg'],
  '/Members': ['Join Us · Membership | Swastik Srijan Foundation', 'Become a member of Swastik Srijan Foundation, volunteer, or take up a leadership, department or state role. Apply online / आवेदन करें.', '/images/share/members-hub.jpg'],
  '/Donate': ['Donate to Swastik Srijan Foundation | Support Our Mission', 'Support education, health, livelihoods and community development through Swastik Srijan Foundation.', '/images/uploads/donate-hero.jpg'],
  '/Donor': ['Become a Donor | Swastik Srijan Foundation', 'Support transparent giving and help strengthen education, health and community development initiatives.', '/images/real/direct-relief-women.jpg'],
  '/CSRPartnership': ['CSR Partnership | Corporate Social Responsibility', 'Partner with Swastik Srijan Foundation for meaningful CSR initiatives and sustainable community impact.', '/images/csr-hero.png'],
  '/PartnerWithUs': ['Partner With Us | Swastik Srijan Foundation', 'Explore partnership opportunities for institutions, NGOs, healthcare organizations, companies and community initiatives.', '/images/uploads/csr-unity.jpg'],
  '/Contact': ['Contact Us | Swastik Srijan Foundation', 'Call +91 97183 46691 or email info@swastiksrijan.org. Registered office: Ward No. 1, Dadar, Post Office Rahat, District Rewa, Madhya Pradesh 486446, India.', '/images/og-contact-2026-12c.jpg'],
  '/Blog': ['Blog & Impact Stories | Swastik Srijan Foundation', 'Read real stories about education, health, community support, volunteering and social impact across India.', homeImage],
  '/Blog/awareness': ['Awareness / जागरूकता | SSF Knowledge & Awareness', 'Practical public-interest awareness, responsible information sharing and everyday civic learning from SSF.', '/images/real/awareness-poster-viewing.jpg'],
  '/Blog/education-and-skill': ['Education & Skill (शिक्षा और कौशल) | SSF Blog', 'Learning, English, communication, digital skills and practical career development resources.', '/images/uploads/learning-hub-1.jpg'],
  '/Blog/safety': ['Safety / सुरक्षा | SSF Knowledge & Awareness', 'Practical safety awareness covering everyday risks, emergency preparedness and family safety.', '/images/protection-ecosystem.png'],
  '/Blog/health': ['Health / स्वास्थ्य | SSF Knowledge & Awareness', 'Health awareness, hygiene, preventive habits and responsible use of professional health advice.', '/images/real/news_media_1.jpg'],
  '/Blog/environment': ['Environment / पर्यावरण | SSF Knowledge & Awareness', 'Environmental responsibility, tree plantation, conservation and sustainable community practices.', '/images/uploads/tree-planting.jpg'],
  '/Blog/ssf-activities': ['SSF Activities and Community Work | SSF Blog', 'Documented SSF initiatives, participation, learning activities and community-oriented efforts.', '/images/real/foundation_banner.jpg'],
  '/Blog/digital-safety': ['Digital Safety (डिजिटल सुरक्षा) | SSF Blog', 'Protect accounts, devices, OTPs, passwords and personal information from online risks and scams.', '/images/real/integrity-pledge.jpg'],
  '/Blog/students-and-youth': ['Students & Youth (विद्यार्थी) | SSF Blog', 'Career readiness, communication, confidence, digital skills and practical learning for young people.', '/images/ssf-youth-career.png'],
  '/Blog/knowledge-and-awareness': ['Knowledge & Awareness (ज्ञान) | SSF Blog', 'Simple, practical explanations of useful concepts, safety, digital and social awareness.', '/images/uploads/objective-hero-v2.png'],
  '/Blog/social-impact': ['Social Impact / सामाजिक प्रभाव | SSF Knowledge & Awareness', 'Community needs, participation, education, health, livelihood initiatives and responsible action.', '/images/real/community-education-meeting.jpg'],
  '/Blog/learning-and-responsibility': ['Learning & Responsibility (सीख) | SSF Blog', 'Continuous learning, discipline, teamwork, leadership and responsibility in everyday life.', '/images/og-academy-2026-12.jpg'],
  '/Blog/public-awareness': ['Public Awareness / जन-जागरूकता | SSF Knowledge & Awareness', 'Responsible public-interest information, safety messages, campaigns and community participation.', '/images/real/community-education-meeting.jpg'],
  '/Media': ['Media Gallery | Swastik Srijan Foundation', 'Photos and videos from our programs, events and community impact work.', '/images/gallery.png'],
  '/Campaign': ['Education for Every Child — Learning Without Barriers | Swastik Srijan Foundation Samiti', 'SSF’s priority public campaign is in preparation. The Rewa pilot will invite project-specific public support only after local permission, beneficiary assessment, item-wise budget and payment/receipt checks are complete. SSF continues to work across wider social-development priorities.', '/images/og-campaign-2026-12c.jpg'],
  '/Campaigns': ['Education for Every Child — Learning Without Barriers | Swastik Srijan Foundation Samiti', 'SSF’s priority public campaign is in preparation. The Rewa pilot will invite project-specific public support only after local permission, beneficiary assessment, item-wise budget and payment/receipt checks are complete. SSF continues to work across wider social-development priorities.', '/images/share/campaign-hub.jpg'],
  // Every campaign card has a dedicated URL with its own Open Graph image and preview.
  '/Campaign/education': ['शिक्षा अभियान | Swastik Srijan Foundation Samiti', 'बच्चों और युवाओं की सीखने की यात्रा में जिम्मेदार सहयोग करें। यह प्रस्तावित कार्यक्षेत्र स्थानीय जरूरत, अनुमति और वास्तविक बजट के आधार पर आगे बढ़ेगा।', '/images/share/campaign-education.jpg', '/Campaign#education'],
  '/Campaign/digital-learning': ['डिजिटल एवं अनुभवात्मक शिक्षा | Swastik Srijan Foundation Samiti', 'डिजिटल संसाधनों और अनुभवात्मक सीखने तक पहुंच बढ़ाने की प्रस्तावित पहल।', '/images/share/campaign-digital-learning.jpg', '/Campaign#digital-learning'],
  '/Campaign/health': ['स्वास्थ्य जागरूकता | Swastik Srijan Foundation Samiti', 'समुदायों में स्वास्थ्य जागरूकता और जिम्मेदार स्थानीय सहयोग की पहल।', '/images/share/campaign-health.jpg', '/Campaign#health'],
  '/Campaign/women-empowerment': ['महिला सशक्तिकरण एवं कौशल विकास | Swastik Srijan Foundation Samiti', 'महिलाओं के लिए कौशल, सीखने और आजीविका के अवसर विकसित करने की प्रस्तावित पहल।', '/images/share/campaign-women-empowerment.jpg', '/Campaign#women-empowerment'],
  '/Campaign/rural-development': ['ग्रामीण विकास | Swastik Srijan Foundation Samiti', 'स्थानीय जरूरतों और समुदाय की भागीदारी पर आधारित ग्रामीण विकास की पहल।', '/images/share/campaign-rural-development.jpg', '/Campaign#rural-development'],
  '/Campaign/environment': ['पर्यावरण संरक्षण | Swastik Srijan Foundation Samiti', 'स्वच्छ और हरित समुदायों के लिए पर्यावरण जागरूकता और स्थानीय भागीदारी।', '/images/share/campaign-environment.jpg', '/Campaign#environment'],
  '/Campaign/child-development': ['बाल एवं सामुदायिक कल्याण | Swastik Srijan Foundation Samiti', 'बच्चों और समुदायों के कल्याण के लिए जरूरत-आधारित और सुरक्षित पहल।', '/images/share/campaign-child-development.jpg', '/Campaign#child-development'],
  '/Campaign/direct-assistance': ['प्रत्यक्ष सहायता | Swastik Srijan Foundation Samiti', 'सत्यापित जरूरतों के आधार पर सम्मानजनक और जिम्मेदार प्रत्यक्ष सहायता।', '/images/share/campaign-direct-assistance.jpg', '/Campaign#direct-assistance'],
  '/Campaign/education-pilot': ['Education for Every Child — Learning Without Barriers | SSF', 'रीवा शिक्षा पायलट तैयारी चरण में है। परियोजना-विशिष्ट सार्वजनिक अपील स्थानीय अनुमति, लाभार्थी आकलन, मदवार बजट और भुगतान/रसीद सत्यापन के बाद ही शुरू होगी।', '/images/share/campaign-education.jpg', '/Campaign#education-pilot'],
  '/Campaign/public-support': ['Public Support | Swastik Srijan Foundation Samiti', 'SSF के सामान्य संगठनात्मक सहयोग की जानकारी। यह रीवा शिक्षा पायलट के लिए परियोजना-विशिष्ट अपील नहीं है; उसकी सार्वजनिक अपील अनुमति, स्थानीय आकलन, मदवार बजट और भुगतान/रसीद सत्यापन के बाद ही प्रकाशित होगी।', '/images/share/campaign-public-support.jpg', '/DonateAndSupport'],
  '/Campaign/monthly-giving': ['SSF Monthly Giving Circle | Swastik Srijan Foundation Samiti', 'SSF के प्रस्तावित मासिक सहयोग समूह से जुड़ने की जानकारी। स्वैच्छिक सहयोग, स्पष्ट सहमति और रसीदों के साथ।', '/images/share/campaign-monthly-giving.jpg', '/Campaign#monthly-giving'],
  '/Campaign/csr-partnership': ['CSR एवं संस्थागत संवाद | Swastik Srijan Foundation Samiti', 'संस्थागत परिचय और प्रारंभिक साझेदारी चर्चा। CSR funding eligibility और कानूनी आवश्यकताओं का सत्यापन आवश्यक है।', '/images/share/campaign-csr-partnership.jpg', '/Campaign#csr-partnership'],
  // Keep previously shared campaign URLs working; route them to the current canonical cards.
  '/Campaigns/education': ['शिक्षा अभियान | Swastik Srijan Foundation Samiti', 'बच्चों और युवाओं की सीखने की यात्रा में जिम्मेदार सहयोग करें।', '/images/share/campaign-education.jpg', '/Campaign/education'],
  '/Campaigns/skills': ['कौशल एवं आजीविका विकास | Swastik Srijan Foundation Samiti', 'कौशल, अवसर और आत्मनिर्भरता की शुरुआत में साथ दें।', '/images/share/campaign-women-empowerment.jpg', '/Campaign/women-empowerment'],
  '/Campaigns/women-child': ['महिला एवं बाल विकास | Swastik Srijan Foundation Samiti', 'महिलाओं और बच्चों के बेहतर भविष्य के लिए सहयोग करें।', '/images/share/campaign-child-development.jpg', '/Campaign/child-development'],
  '/Campaigns/health': ['स्वास्थ्य एवं कल्याण | Swastik Srijan Foundation Samiti', 'स्वस्थ और जागरूक समुदाय बनाने में भागीदार बनें।', '/images/share/campaign-health.jpg', '/Campaign/health'],
  '/Campaigns/environment': ['पर्यावरण संरक्षण | Swastik Srijan Foundation Samiti', 'प्रकृति और आने वाली पीढ़ियों के लिए योगदान दें।', '/images/share/campaign-environment.jpg', '/Campaign/environment'],
  '/Campaigns/agriculture': ['कृषि एवं ग्रामीण विकास | Swastik Srijan Foundation Samiti', 'गांवों में अवसर और आजीविका बढ़ाने के प्रयासों से जुड़ें।', '/images/share/campaign-rural-development.jpg', '/Campaign/rural-development'],
  '/Campaigns/social-justice': ['सामाजिक जागरूकता | Swastik Srijan Foundation Samiti', 'जागरूक और संवेदनशील समाज के निर्माण के लिए SSF के कार्यक्षेत्र देखें।', '/images/share/campaign-hub.jpg', '/Campaign#work-areas'],
  '/Campaigns/disability-rehabilitation': ['समावेशन एवं सामुदायिक कल्याण | Swastik Srijan Foundation Samiti', 'समावेशी और संवेदनशील सामुदायिक कार्यक्षेत्रों की जानकारी।', '/images/share/campaign-hub.jpg', '/Campaign#work-areas'],
  '/Campaigns/animal-protection': ['समुदाय एवं पर्यावरण | Swastik Srijan Foundation Samiti', 'SSF के वर्तमान घोषित सामाजिक विकास कार्यक्षेत्रों की जानकारी।', '/images/share/campaign-hub.jpg', '/Campaign#work-areas'],
  '/Campaigns/religious-cultural': ['समुदाय एवं सामाजिक विकास | Swastik Srijan Foundation Samiti', 'SSF के वर्तमान घोषित सामाजिक विकास कार्यक्षेत्रों की जानकारी।', '/images/share/campaign-hub.jpg', '/Campaign#work-areas'],
  '/BharatVikasModel': ['Bharat Vikas Model | Swastik Srijan Foundation', 'A long-term vision for integrated education, skills, agriculture, research, health, technology and sustainable development, beginning with a Rewa-first approach.', 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=2200&q=85'],
  '/UpcomingProjects': ['Upcoming Projects | Swastik Srijan Foundation', 'Discover planned initiatives across education, health, livelihoods and community development.', '/images/real/dreams-taking-flight.png'],
  '/LearningHub': ['Free Learning Resources and Courses | SSF Learning Hub', 'Free courses, lessons and resources from Swastik Srijan Foundation on education, digital skills, financial literacy and career guidance.', '/images/og-academy-2026-12.jpg'],
  '/AwarenessQuiz': ['Awareness Quiz & Certificate | Swastik Srijan Foundation', 'Take the free SSF awareness quiz on your rights, government schemes and health. Score 80% or more and download your certificate instantly.', '/images/real/awareness-poster-viewing.jpg'],
  '/HelpCentre': ['Free Help Centre for Forms, Documents and Applications | SSF', 'Free guidance with government forms, documents, applications, banking and digital tasks. Office in Rewa, help for anyone across India.', '/images/real/community-education-meeting.jpg'],
  '/SkillPrograms': ['Youth Skill Development and Employability | SSF Rewa', 'Skill development for youth and women in Rewa, Madhya Pradesh: employability training, resume building, mock interviews, industry guidance and job linkage.', '/images/real/women_empowerment_tailoring.jpg'],
  '/PrivacyPolicy': ['Privacy Policy | Swastik Srijan Foundation', 'Learn how Swastik Srijan Foundation collects, uses and protects personal information.', '/images/real/integrity-pledge.jpg'],
  '/TermsAndConditions': ['Terms & Conditions | Swastik Srijan Foundation', 'Read the terms and conditions for using the Swastik Srijan Foundation website and services.', '/images/real/academy-board-compliance.jpg'],
  '/DonationRefundPolicy': ['Donation & Refund Policy | Swastik Srijan Foundation', 'Read our transparent policy on donations, refunds and contribution handling.', '/images/real/online-food-support-clipping.jpg'],
  '/CookiePolicy': ['Cookie Policy | Swastik Srijan Foundation', 'Learn how Swastik Srijan Foundation uses cookies and similar technologies.', '/images/real/awareness-poster-viewing.jpg'],
  '/Transparency': ['Transparency & Reports | Swastik Srijan Foundation', 'Our commitment to transparency through reports, impact information and governance details.', '/images/real/ncw_pledge_certificate.jpg'],
  '/RegistrationDetails': ['Registration & Compliance | Swastik Srijan Foundation', 'View registration, legal and compliance information for Swastik Srijan Foundation Samiti.', '/images/uploads/ngo-darpan.jpg']
};

const escapeHtml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const source = fs.readFileSync(indexPath, 'utf8');

function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Breadcrumb trail for a route, e.g. /Blog/health -> Home > Blog > Health.
function breadcrumbTrail(route, title) {
  const parts = route.split('/').filter(Boolean);
  const trail = [{ name: 'Home', url: `${site}/` }];
  let path = '';
  for (const part of parts) {
    path += `/${part}`;
    trail.push({ name: part.replace(/-/g, ' ').replace(/&/g, 'and'), url: `${site}${path}` });
  }
  const pageName = title.split('|')[0].trim();
  if (pageName) trail[trail.length - 1].name = pageName;
  return trail;
}

function structuredData(route, title, description, absoluteImage) {
  const url = `${site}${route}`;
  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${site}/#organization` },
      about: { '@id': `${site}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: breadcrumbTrail(route, title).map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    },
  ];
  if (absoluteImage) graph[0].primaryImageOfPage = { '@type': 'ImageObject', url: absoluteImage };
  const faqs = SEO_FAQS[route];
  if (faqs && faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }
  return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/<\//g, '<\\/')}\n</script>\n`;
}

function jpegSize(buf) {
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) { offset += 1; continue; }
    const marker = buf[offset + 1];
    const length = buf.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  return null;
}

// Share previews render faster and more reliably when the card announces its
// dimensions instead of the crawler having to download the image first.
function imageSize(imagePath) {
  const file = path.join(distDir, imagePath.split('?')[0].replace(/^\//, ''));
  try {
    const buf = fs.readFileSync(file).subarray(0, 65536);
    if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (buf[0] === 0xff && buf[1] === 0xd8) return jpegSize(buf);
  } catch {
    return null;
  }
  return null;
}

function buildHtml(route, [title, description, image, redirectTarget, options]) {
  const url = `${site}${route === '/' ? '/' : route}`;
  const canonicalUrl = options?.canonical
    ? `${site}${options.canonical}`
    : (redirectTarget ? `${site}${redirectTarget.split("#")[0]}` : url);
  const absoluteImage = image ? (image.startsWith("http") ? image : `${site}${image}`) : null;
  let html = source;

  html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${canonicalUrl}" />`);
  html = html.replace(/<meta name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  if (NOINDEX_ROUTES.has(route)) {
    html = html.replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="noindex,nofollow,noarchive" />');
  }
  html = html.replace(/<meta property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  html = html.replace(/<meta property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  html = html.replace(/<meta property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`);
  html = html.replace(/<meta name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
  html = html.replace(/<meta name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`);
  if (absoluteImage) {
    html = html.replace(/<meta property="og:image"[^>]*>/i, `<meta property="og:image" content="${absoluteImage}" />`);
    html = html.replace(/<meta name="twitter:card"[^>]*>/i, '<meta name="twitter:card" content="summary_large_image" />');
    html = html.replace(/<meta name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${absoluteImage}" />`);
    const imageType = /\.svg(?:$|\?)/i.test(image) ? "image/svg+xml" : (/\.png(?:$|\?)/i.test(image) ? "image/png" : "image/jpeg");
    const size = imageType === "image/svg+xml" ? null : imageSize(image);
    const sizeTags = size
      ? `
    <meta property="og:image:width" content="${size.width}" />
    <meta property="og:image:height" content="${size.height}" />`
      : "";
    html = html.replace(`<meta property="og:image" content="${absoluteImage}" />`, `<meta property="og:image" content="${absoluteImage}" />
    <meta property="og:image:secure_url" content="${absoluteImage}" />
    <meta property="og:image:type" content="${imageType}" />${sizeTags}
    <meta property="og:image:alt" content="${escapeHtml(title)}" />`);
  } else {
    // Do not inherit the website-wide logo/photo on campaign share cards.
    html = html.replace(/<meta property="og:image"[^>]*>\s*/i, "");
    html = html.replace(/<meta property="og:image:[^>]*>\s*/gi, "");
    html = html.replace(/<meta name="twitter:image"[^>]*>\s*/i, "");
    html = html.replace(/<meta name="twitter:card"[^>]*>/i, '<meta name="twitter:card" content="summary" />');
    html = html.replace(/<link rel="image_src"[^>]*>\s*/i, "");
  }
  html = html.replace(/<meta property="og:site_name"[^>]*>/i, '<meta property="og:site_name" content="Swastik Srijan Foundation Samiti" />');
  if (redirectTarget) {
    html = html.replace('</head>', `<meta http-equiv="refresh" content="0;url=${redirectTarget}" /></head>`);
    // These URLs exist to provide social previews, then send people to the
    // canonical campaign anchor. Do not boot the SPA on this redirect-only URL.
    html = html.replace(/<script[^>]*type="module"[^>]*><\/script>\s*/gi, '');
    // Never leave a blank page behind if the refresh is blocked.
    html = html.replace('</body>', `<div style="padding:40px;text-align:center;font-family:system-ui,sans-serif">Open <a href="${site}${redirectTarget}">${site}${redirectTarget}</a></div></body>`);
  } else {
    html = html.replace('</head>', `${structuredData(route, title, description, absoluteImage)}</head>`);
  }

  return html;
}

for (const [route, data] of Object.entries(pages)) {
  if (route === '/') continue;
  const targetDir = path.join(distDir, route.slice(1));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), buildHtml(route, data));
}

// SSF-IMS (OneOffice) and the admin/office apps are client-rendered. Emit a
// static shell for each fixed route so direct URLs and refreshes don't 404 on
// static hosts (Vercel serves dist/<route>/index.html for /<route>).
const appRoutes = [
  // Core IMS sections and static registers from src/routeTree.gen.ts.
  // Keep direct URLs and refreshes working on static hosts as new routes are added.
  '/ims', '/ims/volunteer-network', '/ims/users', '/ims/social', '/ims/separations',
  '/ims/search', '/ims/reports', '/ims/registers', '/ims/procurement', '/ims/policies',
  '/ims/permissions', '/ims/org-profile-pdf', '/ims/org-profile', '/ims/official-documents',
  '/ims/office', '/ims/notifications', '/ims/membership-contributions', '/ims/members',
  '/ims/meetings', '/ims/managing-committee', '/ims/letterhead', '/ims/learning-certificates',
  '/ims/knowledge', '/ims/integrity', '/ims/impact', '/ims/history', '/ims/download-center',
  '/ims/donor-slips', '/ims/data', '/ims/contacts', '/ims/constitution', '/ims/cash-book',
  '/ims/cases', '/ims/bank-book', '/ims/audit-trail', '/ims/appointment-letters',
  '/ims/annual-reports', '/ims/activities', '/ims/finance',
  '/ims/finance/statement-import', '/ims/finance/receipts-payments',
  '/ims/finance/ledger', '/ims/finance/cost-centres',
  '/admin', '/AdminPortal',

];
for (const route of appRoutes) {
  const targetDir = path.join(distDir, route.slice(1));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), source);
}

// Build a real-photo social preview image for the Campaign hub and every shareable card.
const campaignShareCards = [
  { slug: 'hub', photo: '/images/classroom-mat-session.jpg', hindi: 'हर बच्चे के लिए शिक्षा — बिना बाधाओं के सीखना', english: 'Education for Every Child — Learning Without Barriers', kicker: 'SSF PRIORITY PUBLIC CAMPAIGN' },
  { slug: 'education', photo: '/images/rural-education.jpg', hindi: 'हर बच्चे के लिए शिक्षा', english: 'Education for Every Child', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'digital-learning', photo: '/images/rural-education.jpg', hindi: 'डिजिटल एवं अनुभवात्मक शिक्षा', english: 'Digital Experiential Learning', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'health', photo: '/images/health-program-masks.jpg', hindi: 'स्वास्थ्य जागरूकता', english: 'Health Awareness', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'women-empowerment', photo: '/images/real/women_empowerment_tailoring.jpg', hindi: 'महिला सशक्तिकरण', english: 'Women Empowerment & Skills', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'rural-development', photo: '/images/real/cloth-distribution.jpg', hindi: 'ग्रामीण विकास', english: 'Rural Development', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'environment', photo: '/images/tree-planting-1.jpg', hindi: 'पर्यावरण संरक्षण', english: 'Environment', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'child-development', photo: '/images/real/children-gathering.jpg', hindi: 'बाल एवं सामुदायिक कल्याण', english: 'Child & Community Welfare', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'direct-assistance', photo: '/images/real/direct-aid-mask.jpg', hindi: 'प्रत्यक्ष सहायता', english: 'Direct Assistance', kicker: 'SSF SOCIAL IMPACT CAMPAIGN' },
  { slug: 'public-support', photo: '/images/real/foundation_banner.jpg', hindi: 'सार्वजनिक सहयोग', english: 'Public Support', kicker: 'DOMESTIC COMMUNITY SUPPORT' },
  { slug: 'monthly-giving', photo: '/images/real/foundation_banner.jpg', hindi: 'मासिक सहयोग समूह', english: 'SSF Monthly Giving Circle', kicker: 'VOLUNTARY MONTHLY SUPPORT' },
  { slug: 'csr-partnership', photo: '/images/real/foundation_banner.jpg', hindi: 'संस्थागत साझेदारी संवाद', english: 'CSR & Institutional Discussion', kicker: 'INSTITUTIONAL INTRODUCTION' },
];
for (const card of campaignShareCards) {
  await buildShareCard({
    photo: path.join(distDir, card.photo.slice(1)),
    hindi: card.hindi,
    english: card.english,
    kicker: card.kicker,
    brand: 'Swastik Srijan Foundation',
    brandHindi: 'स्वास्तिक सृजन फाउंडेशन समिति',
    out: path.join(distDir, `images/share/campaign-${card.slug}.jpg`),
  });
}

// Every join role gets its own share card: a real photograph of the Foundation
// with the role name in Hindi and English and the Foundation name over it, so a
// shared link previews a photo AND shows which role the link is for. The page
// then redirects to that role's application form.
const rolePhoto = '/images/uploads/members-group.jpg';
const brandName = 'Swastik Srijan Foundation';
const brandHindi = 'स्वास्तिक सृजन फाउंडेशन समिति';
for (const role of JOIN_ROLES) {
  const group = findGroup(role.group);
  const groupEn = group ? group.en : 'Membership & Participation';
  const title = `${role.en} (${role.hi}) | ${brandName}`;
  const description = `Join ${brandName} as ${role.en} (${role.hi}) — ${groupEn}. Apply online / आवेदन करें.`;
  const image = `/images/share/members-${role.slug}.jpg`;
  await buildShareCard({
    photo: path.join(distDir, rolePhoto.slice(1)),
    hindi: role.hi,
    english: role.en,
    kicker: 'JOIN US · MEMBERSHIP',
    brand: brandName,
    brandHindi,
    out: path.join(distDir, image.slice(1)),
  });
  const targetDir = path.join(distDir, 'Members', role.slug);
  fs.mkdirSync(targetDir, { recursive: true });
  let html = buildHtml(`/Members/${role.slug}`, [title, description, image, `/Members?role=${role.slug}`]);
  // This page exists only for the preview and redirects at once, so it must not
  // boot the app on a route the app does not serve.
  html = html.replace(/<script[^>]*type="module"[^>]*><\/script>\s*/gi, '');
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
}

// The join hub itself also previews a photo with the Foundation name on it.
await buildShareCard({
  photo: path.join(distDir, rolePhoto.slice(1)),
  hindi: 'सदस्य बनें',
  english: 'Join Us · Membership',
  kicker: 'SWASTIK SRIJAN FOUNDATION',
  brand: brandName,
  brandHindi,
  out: path.join(distDir, 'images/share/members-hub.jpg'),
});


fs.writeFileSync(indexPath, buildHtml('/', pages['/']));

// The sitemap is generated from the same map, so a page can never be published
// without being listed. Redirect-only entries are left out: Google should index
// the destination, not the hop.
const today = new Date().toISOString().slice(0, 10);
const hubRoutes = ['/About', '/OurInitiatives', '/Campaign', '/Campaigns', '/Donate', '/GetInvolved', '/Contact', '/Blog', '/Members'];
const sitemapEntries = Object.entries(pages)
  .filter(([route, data]) => !data[3] && !(data[4] && data[4].canonical) && !NOINDEX_ROUTES.has(route))
  .map(([route, data]) => {
    const loc = escapeXml(`${site}${route}`);
    const priority = route === '/' ? '1.0' : hubRoutes.includes(route) ? '0.9' : '0.7';
    const changefreq = route === '/' || route === '/Blog' ? 'weekly' : 'monthly';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join('\n');
fs.writeFileSync(
  path.join(distDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`
);
console.log(`Sitemap: ${Object.entries(pages).filter(([, d]) => !d[3]).length} URLs`);
console.log(`Generated ${Object.keys(pages).length} SEO route pages + ${appRoutes.length} app route shells + ${JOIN_ROLES.length} role share pages.`);
console.log(`Home fallback image: ${site}${homeImage}`);
