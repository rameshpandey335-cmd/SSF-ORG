import { useState } from "react";
import { motion } from "framer-motion";
import { X, Languages } from "lucide-react";

// 🔹 Blog Data with Hindi translations & Real Images
const BLOG_POSTS = [
  {
    id: 1,
    title: {
      en: "The Gift of Life: Plasma Donation Initiative",
      hi: "जीवन का उपहार: प्लाज्मा दान पहल"
    },
    date: "May 2021",
    image: "/images/real/news_media_1.webp",
    short: {
      en: "A historical account of plasma-donation awareness and donor coordination during the COVID-19 period.",
      hi: "प्लाज्मा दान मरीजों को महत्वपूर्ण एंटीबॉडी प्रदान करके जीवन बचाता है। जानें कि SSF ने इस नेक कार्य में कैसे सहयोग किया।"
    },
    full: {
      en: `Plasma donation is often referred to as 'The Gift of Life.' During the peak of the COVID-19 pandemic, the demand for convalescent plasma skyrocketed, creating a critical bridge between life and death for many. Swastik Srijan Foundation (SSF) recognized this urgency and launched a dedicated Plasma Support Cell.

The archived account describes these support activities:
1. Connect verified donors with families in distress.
2. Educate the public about the safety and requirements of plasma donation.
3. Debunk myths surrounding the donation process to encourage more volunteers.

The process involves separating plasma from the blood and returning the remaining components to the donor. Plasma donation must be assessed and carried out by an authorized blood centre, following medical screening and applicable guidelines. This historical account should not be read as a current donor registry or medical service announcement.`,
      hi: `प्लाज्मा दान को अक्सर 'जीवन का उपहार' कहा जाता है। COVID-19 महामारी के चरम के दौरान, स्वस्थ हो चुके व्यक्तियों के प्लाज्मा की मांग आसमान छू गई, जिससे कई लोगों के लिए जीवन और मृत्यु के बीच एक महत्वपूर्ण पुल बन गया। स्वास्तिक सृजन फाउंडेशन (SSF) ने इस तात्कालिकता को पहचाना और एक समर्पित प्लाज्मा सपोर्ट सेल लॉन्च किया।

हमारी टीम ने चौबीसों घंटे काम किया:
1. संकट में फंसे परिवारों के साथ सत्यापित दाताओं को जोड़ना।
2. जनता को प्लाज्मा दान की सुरक्षा और आवश्यकताओं के बारे में शिक्षित करना।
3. अधिक स्वयंसेवकों को प्रोत्साहित करने के लिए दान प्रक्रिया से जुड़ी भ्रांतियों को दूर करना।

इस प्रक्रिया में रक्त से प्लाज्मा को अलग करना और शेष घटकों को दाता को वापस करना शामिल है। यह एक सुरक्षित, दर्द रहित प्रक्रिया है जो तीन लोगों तक का जीवन बचा सकती है। SSF भविष्य की चिकित्सा आपात स्थितियों का तेजी से जवाब देने के लिए रक्त और प्लाज्मा दाताओं की एक रजिस्ट्री बनाए रखना जारी रखता है। आपका एक दान किसी के लिए चमत्कार साबित हो सकता है जिसकी वे प्रार्थना कर रहे हैं।`
    }
  },
  {
    id: 2,
    title: {
      en: "Masks for All: Community Initiative",
      hi: "सभी के लिए मास्क: सामुदायिक पहल"
    },
    date: "June 2021",
    image: "/images/protection-ecosystem.png",
    short: {
      en: "A record of SSF’s COVID-19 community-service and relief activities, which were also reported in newspapers.",
      hi: "COVID-19 के दौरान SSF की सामुदायिक सेवा और राहत गतिविधियों का विवरण, जिनकी खबरें अखबारों में भी प्रकाशित हुईं।"
    },
    full: {
      en: `During the COVID-19 pandemic, Swastik Srijan Foundation carried out community-service and relief activities to support people affected by the crisis. The Foundation’s work during this period was reported in newspapers on multiple occasions.

The archived coverage and activity records document the Foundation’s contribution during an exceptionally difficult period. This is a historical account; specific activities and beneficiary numbers should be read from the corresponding newspaper reports and original records.`,
      hi: `COVID-19 महामारी के दौरान स्वास्तिक सृजन फाउंडेशन ने संकट से प्रभावित लोगों की सहायता के लिए सामुदायिक सेवा और राहत के कई कार्य किए। इस अवधि में फाउंडेशन के कार्यों की खबरें कई बार अखबारों में प्रकाशित हुईं।

अभिलेखित समाचार और गतिविधि संबंधी रिकॉर्ड उस कठिन समय में फाउंडेशन के योगदान का विवरण देते हैं। यह एक ऐतिहासिक विवरण है; विशेष गतिविधियों और लाभार्थियों की संख्या के लिए संबंधित समाचार-कतरनों और मूल रिकॉर्ड को देखा जाना चाहिए।`
    }
  },
  {
    id: 3,
    title: {
      en: "Dadar School Improvement Program",
      hi: "दादर स्कूल सुधार कार्यक्रम"
    },
    date: "Jan 2022",
    image: "/images/uploads/learning-hub-1.webp",
    short: {
      en: "SSF provided computer support to a school. The initiative was covered in the news, and subsequent school results included individual students scoring 98 and 95 marks.",
      hi: "SSF ने एक स्कूल को कंप्यूटर सहायता दी। इस पहल की खबर प्रकाशित हुई और इसके बाद स्कूल के परिणामों में कुछ विद्यार्थियों ने 98 और 95 अंक प्राप्त किए।"
    },
    full: {
      en: `At Dadar School, Swastik Srijan Foundation provided computer support to strengthen teaching and learning facilities. The initiative was also covered in newspaper reports.

Following the support, the school’s results improved; some students subsequently scored 98 and 95 marks. These are individual students’ reported marks, not a percentage improvement attributed solely to the computers. The result details should be read alongside the school’s examination records and related news coverage.`,
      hi: `दादर स्कूल में स्वास्तिक सृजन फाउंडेशन ने शिक्षण और अध्ययन सुविधाओं को बेहतर बनाने के लिए कंप्यूटर सहायता दी। इस पहल की खबर अखबार में भी प्रकाशित हुई थी।

इस सहायता के बाद स्कूल के परिणामों में सुधार हुआ और कुछ विद्यार्थियों ने आगे चलकर 98 और 95 अंक प्राप्त किए। ये विद्यार्थियों के व्यक्तिगत प्राप्तांक हैं, कंप्यूटर सहायता के कारण परिणाम में हुई प्रतिशत वृद्धि नहीं। परिणामों के विवरण को स्कूल के परीक्षा रिकॉर्ड और संबंधित समाचारों के साथ देखा जाना चाहिए।`
    }
  },
  {
    id: 4,
    title: {
      en: "Noida Sector 53 Education Initiative",
      hi: "नोएडा सेक्टर 53 शिक्षा पहल"
    },
    date: "March 2022",
    image: "/images/uploads/learning-hub-2.webp",
    short: {
      en: "Modern teaching tools transformed student engagement and learning outcomes.",
      hi: "आधुनिक शिक्षण उपकरणों ने छात्र जुड़ाव और सीखने के परिणामों को बदल दिया।"
    },
    full: {
      en: `The archived account describes education-support activities in Noida Sector 53.

Workshops and motivational sessions helped teachers design customized lesson plans, leading to improved student participation and academic growth.`,
      hi: `SSF ने नोएडा सेक्टर 53 के स्कूलों में बुनियादी ढांचे में सुधार किया और आधुनिक शिक्षण सहायक सामग्री पेश की।

कार्यशालाओं और प्रेरक सत्रों ने शिक्षकों को अनुकूलित पाठ योजनाएं डिजाइन करने में मदद की, जिससे छात्र भागीदारी और शैक्षणिक विकास में सुधार हुआ।`
    }
  },
  {
    id: 5,
    title: {
      en: "A Second Chance: Saving a Dream",
      hi: "एक दूसरा मौका: एक सपने को बचाना"
    },
    date: "Aug 2022",
    image: "/images/real/scholarship_distribution.jpg",
    short: {
      en: "SSF paid pending school fees to save a child's education.",
      hi: "SSF ने एक बच्चे की शिक्षा बचाने के लिए लंबित स्कूल फीस का भुगतान किया।"
    },
    full: {
      en: `A young boy in Noida was on the verge of losing his school admission due to unpaid fees.

SSF stepped in, paid the fees, and ensured uninterrupted education. The account describes fee assistance intended to help the child continue schooling.`,
      hi: `नोएडा में एक युवा लड़का अवैतनिक फीस के कारण अपने स्कूल प्रवेश खोने के कगार पर था।

SSF ने हस्तक्षेप किया, फीस का भुगतान किया, और निर्बाध शिक्षा सुनिश्चित की। इस समर्थन ने आशा बहाल की और बच्चे के सफल होने के दृढ़ संकल्प को मजबूत किया।`
    }
  },
  {
    id: 6,
    title: {
      en: "Empowering Migrants: Hope & Resilience",
      hi: "प्रवासियों को सशक्त बनाना: आशा और लचीलापन"
    },
    date: "Feb 2023",
    image: "/images/real/boys-group-photo.jpg",
    short: {
      en: "SSF supported migrant families with food, clothing, and education kits.",
      hi: "SSF ने प्रवासी परिवारों को भोजन, कपड़े और शिक्षा किट के साथ समर्थन दिया।"
    },
    full: {
      en: `SSF assisted migrant families from Rewa, Madhya Pradesh, relocating to Maharashtra.

Essential supplies, hygiene kits, and educational materials were distributed. Volunteers worked closely with families, fostering trust and hope for a better future.`,
      hi: `SSF ने रीवा, मध्य प्रदेश से महाराष्ट्र में स्थानांतरित हो रहे प्रवासी परिवारों की सहायता की।

आवश्यक आपूर्ति, स्वच्छता किट और शैक्षिक सामग्री वितरित की गई। स्वयंसेवकों ने परिवारों के साथ मिलकर काम किया, बेहतर भविष्य के लिए विश्वास और आशा को बढ़ावा दिया।`
    }
  },
  {
    id: 7,
    title: {
      en: "Empowering Women: A Symphony of Change",
      hi: "महिला सशक्तिकरण: परिवर्तन की एक सिम्फनी"
    },
    date: "Jan 2024",
    image: "/images/real/ncw_pledge_certificate.webp",
    short: {
      en: "Empowering women through self-defense, entrepreneurship support, and legal advocacy.",
      hi: "आत्मरक्षा, उद्यमिता समर्थन और कानूनी वकालत के माध्यम से महिलाओं को सशक्त बनाना।"
    },
    full: {
      en: `Swastik Srijan Foundation is at the forefront of empowering women, recognizing their pivotal role in community development. We are committed to dismantling barriers and providing opportunities for women to realize their full potential.

Our medical outreach programs focus on holistic well-being, while self-defense workshops aim to enhance safety and confidence. We also support women entrepreneurs with mentorship and financial assistance, and actively advocate for their legal rights, ensuring a secure and equitable environment for all.`,
      hi: `स्वास्तिक सृजन फाउंडेशन महिलाओं को सशक्त बनाने में सबसे आगे है, सामुदायिक विकास में उनकी महत्वपूर्ण भूमिका को पहचानता है। हम बाधाओं को दूर करने और महिलाओं को उनकी पूरी क्षमता का एहसास करने के अवसर प्रदान करने के लिए प्रतिबद्ध हैं।

हमारे चिकित्सा आउटरीच कार्यक्रम समग्र कल्याण पर ध्यान केंद्रित करते हैं, जबकि आत्मरक्षा कार्यशालाओं का उद्देश्य सुरक्षा और आत्मविश्वास बढ़ाना है। हम महिला उद्यमियों को परामर्श और वित्तीय सहायता के साथ भी समर्थन करते हैं, और उनके कानूनी अधिकारों के लिए सक्रिय रूप से वकालत करते हैं, जो सभी के लिए एक सुरक्षित और समान वातावरण सुनिश्चित करते हैं।`
    }
  },
  {
    id: 8,
    title: {
      en: "Direct Relief: Supporting Rural Women",
      hi: "प्रत्यक्ष सहायता: ग्रामीण महिलाओं का समर्थन"
    },
    date: "Feb 2024",
    image: "/images/direct-relief-women.webp",
    short: {
      en: "SSF reaches the doorsteps of rural families with direct material and financial support.",
      hi: "SSF प्रत्यक्ष सामग्री और वित्तीय सहायता के साथ ग्रामीण परिवारों के दरवाजे तक पहुँचता है।"
    },
    full: {
      en: `Our empowerment mission extends beyond training; we provide direct relief to those in immediate need. By identifying vulnerable women in remote villages, SSF ensures they receive essential supplies and initial financial support to sustain their households.

This direct interaction helps us build a deeper bond with the community and understand their challenges first-hand. Every hand extended is a step towards a more inclusive society.`,
      hi: `हमारा सशक्तिकरण मिशन केवल प्रशिक्षण तक ही सीमित नहीं है; हम उन लोगों को प्रत्यक्ष सहायता प्रदान करते हैं जिन्हें तत्काल आवश्यकता होती है। दूरदराज के गांवों में कमजोर महिलाओं की पहचान करके, SSF यह सुनिश्चित करता है कि उन्हें अपने घरों को चलाने के लिए आवश्यक आपूर्ति और प्रारंभिक वित्तीय सहायता मिले।

यह प्रत्यक्ष बातचीत हमें समुदाय के साथ गहरा संबंध बनाने और उनकी चुनौतियों को प्रत्यक्ष रूप से समझने में मदद करती है। बढ़ाया गया हर एक हाथ एक अधिक समावेशी समाज की ओर एक कदम है।`
    }
  },
  {
    id: 9,
    title: {
      en: "Mission Compassion: Local Animal Rescue",
      hi: "मिशन करुणा: स्थानीय पशु बचाव"
    },
    date: "March 2024",
    image: "/images/cow-rescue-mission.webp",
    short: {
      en: "Rescuing animals in distress is a core part of our commitment to a balanced ecosystem.",
      hi: "संकट में फंसे पशुओं को बचाना संतुलित पारिस्थितिकी तंत्र के प्रति हमारी प्रतिबद्धता का एक मुख्य हिस्सा है।"
    },
    full: {
      en: `At Swastik Srijan Foundation, we believe that 'Seva' (Service) extends to all living beings. Recently, our volunteers successfully rescued a cow from a deep village ditch, showing that no life is too small for our attention.

Our animal welfare wing works to protect strays and wildlife, providing medical care and emergency response. We encourage everyone to be compassionate towards the creatures we share our environment with.`,
      hi: `स्वास्तिक सृजन फाउंडेशन में, हमारा मानना है कि 'सेवा' सभी जीवित प्राणियों तक विस्तृत है। हाल ही में, हमारे स्वयंसेवकों ने एक गहरे ग्रामीण गड्ढे से एक गाय को सफलतापूर्वक बचाया, यह दिखाते हुए कि हमारे ध्यान के लिए कोई भी जीवन छोटा नहीं है।

हमारा पशु कल्याण विंग लावारिस पशुओं और वन्यजीवों की रक्षा के लिए काम करता है, चिकित्सा देखभाल और आपातकालीन प्रतिक्रिया प्रदान करता है। हम सभी को उन प्राणियों के प्रति दयालु होने के लिए प्रोत्साहित करते हैं जिनके साथ हम अपना वातावरण साझा करते हैं।`
    }
  },
  {
    id: 10,
    title: {
      en: "Fit Bharat: Promoting Physical Wellness",
      hi: "फिट भारत: शारीरिक स्वास्थ्य को बढ़ावा देना"
    },
    date: "April 2024",
    image: "/images/children-exercise-session.webp",
    short: {
      en: "Starting the day with fitness programs ensures a healthy mind in a healthy body for our students.",
      hi: "फिटनेस कार्यक्रमों के साथ दिन की शुरुआत हमारे छात्रों के लिए स्वस्थ शरीर में स्वस्थ दिमाग सुनिश्चित करती है।"
    },
    full: {
      en: `A healthy nation starts with healthy children. SSF has integrated physical training and exercise sessions into our daily education modules. These sessions not only improve physical fitness but also instill discipline and team spirit among rural students.

From yoga to group exercises, our students learn the importance of maintaining an active lifestyle from a young age. This holistic approach ensures they are ready to face future challenges with energy and confidence.`,
      hi: `एक स्वस्थ राष्ट्र की शुरुआत स्वस्थ बच्चों से होती है। SSF ने हमारे दैनिक शिक्षा मॉड्यूल में शारीरिक प्रशिक्षण और व्यायाम सत्रों को एकीकृत किया है। ये सत्र न केवल शारीरिक फिटनेस में सुधार करते हैं बल्कि ग्रामीण छात्रों के बीच अनुशासन और टीम भावना भी पैदा करते हैं।

योग से लेकर समूह व्यायाम तक, हमारे छात्र कम उम्र से ही सक्रिय जीवनशैली बनाए रखने का महत्व सीखते हैं। यह समग्र दृष्टिकोण सुनिश्चित करता है कि वे ऊर्जा और आत्मविश्वास के साथ भविष्य की चुनौतियों का सामना करने के लिए तैयार हैं।`
    }
  },
  {
    id: 11,
    title: {
      en: "Virasat: Celebrating Cultural Roots",
      hi: "विरासत: सांस्कृतिक जड़ों का उत्सव"
    },
    date: "May 2024",
    image: "/images/cultural-event-children.webp",
    short: {
      en: "Cultural performances by our students help preserve local traditions and build stage confidence.",
      hi: "हमारे छात्रों द्वारा सांस्कृतिक प्रदर्शन स्थानीय परंपराओं को संरक्षित करने और मंच पर आत्मविश्वास बढ़ाने में मदद करते हैं।"
    },
    full: {
      en: `Culture is the soul of our community. SSF National Academy regularly organizes cultural events where children showcase traditional dances, music, and plays. These celebrations provide a platform for rural talent and help students connect with their rich heritage.

Events like 'Virasat' (Heritage) encourage creative expression and help in the all-round personality development of every child involved.`,
      hi: `संस्कृति हमारे समुदाय की आत्मा है। एसएसएफ नेशनल अकादमी नियमित रूप से सांस्कृतिक कार्यक्रमों का आयोजन करती है जहां बच्चे पारंपरिक नृत्य, संगीत और नाटक प्रदर्शित करते हैं। ये उत्सव ग्रामीण प्रतिभाओं के लिए एक मंच प्रदान करते हैं और छात्रों को उनकी समृद्ध विरासत से जुड़ने में मदद करते हैं।

'विरासत' जैसे कार्यक्रम रचनात्मक अभिव्यक्ति को प्रोत्साहित करते हैं और इसमें शामिल हर बच्चे के चहुंमुखी व्यक्तित्व विकास में मदद करते हैं।`
    }
  }
,
  {
    id: "sonauri-rural-self-employment",
    title: {
      en: "Rural Skills to Self-Employment: Mushroom & Cow-Dung-Based Livelihood Guidance",
      hi: "कौशल विकास से स्वरोजगार तक – मशरूम एवं गोबर आधारित प्रशिक्षण"
    },
    date: "Sonauri, Rewa · Programme Update",
    image: "/images/real/sonauri-livelihood-training.webp",
    short: {
      en: "A rural training and guidance initiative on mushroom cultivation and cow-dung-based self-employment opportunities in Sonauri, Rewa.",
      hi: "ग्राम सोनौरी, रीवा में ग्रामीण परिवारों को मशरूम की खेती एवं गोबर आधारित स्वरोजगार के संबंध में प्रशिक्षण और मार्गदर्शन दिया गया।"
    },
    full: {
      en: `Swastik Srijan Foundation Samiti conducted a rural training and guidance initiative in Gram Sonauri, District Rewa, Madhya Pradesh, focusing on mushroom cultivation and cow-dung-based self-employment opportunities.\n\nThe purpose was to introduce practical skills and encourage women, young people and rural families to explore livelihood opportunities using locally available resources. The initiative aims to help communities move beyond only seeking employment and consider ways to create work through their own skills and available resources.\n\nThe Foundation seeks to extend skill development, self-employment guidance and self-reliance initiatives to more rural families.`,
      hi: `आज ग्राम सोनौरी, जिला रीवा (मध्य प्रदेश) में स्वस्तिक सृजन फाउंडेशन समिति द्वारा ग्रामीण परिवारों के लिए मशरूम की खेती एवं गोबर आधारित स्वरोजगार के संबंध में प्रशिक्षण एवं मार्गदर्शन दिया गया।\n\nइस पहल का उद्देश्य महिलाओं, बेटियों, युवाओं और ग्रामीण परिवारों को नए कौशल सिखाकर उन्हें स्वयं का काम शुरू करने के लिए सक्षम बनाना है। संस्था चाहती है कि ग्रामीण परिवार केवल रोजगार की तलाश न करें, बल्कि अपने हुनर और उपलब्ध संसाधनों के माध्यम से रोजगार के नए अवसर स्वयं तैयार कर सकें।\n\nसंस्था का प्रयास है कि अधिक से अधिक परिवारों तक कौशल विकास, स्वरोजगार और आत्मनिर्भरता की पहल पहुँचे।\n\nहमारा विश्वास है — हर व्यक्ति में हुनर है, जरूरत है उसे सही दिशा और अवसर देने की।\n\nस्थान: ग्राम सोनौरी, जिला रीवा, मध्य प्रदेश।\n\nस्वस्तिक सृजन फाउंडेशन समिति · सेवा • समर्पण • समग्र विकास।`
    }
  },
  {
    id: "ssf-nursery-50-plus-plants",
    title: {
      en: "SSF Nursery: An Initiative to Arrange 50+ Plants",
      hi: "SSF NURSERY – 50+ पौधों की व्यवस्था हेतु पहल"
    },
    date: "Rewa · Programme Update",
    image: "/images/real/ssf-nursery-plantation.webp",
    short: {
      en: "An initiative has been taken to make more than 50 plants available for the proposed SSF Nursery. Establishment work is in progress.",
      hi: "प्रस्तावित SSF नर्सरी के लिए 50 से अधिक पौधे उपलब्ध कराने की पहल की गई है। नर्सरी की स्थापना की दिशा में कार्य प्रगति पर है।"
    },
    full: {
      en: `Swastik Srijan Foundation Samiti has taken an initiative to arrange more than 50 plants for its proposed nursery. Work toward establishing and organising the nursery is in progress.\n\nThis is a step toward expanding greenery, encouraging environmental responsibility and supporting community participation. The nursery is under development and is not being presented as fully operational at this stage.\n\nA small step toward a greener environment, in the name of nature.`,
      hi: `स्वस्तिक सृजन फाउंडेशन समिति द्वारा प्रस्तावित नर्सरी के लिए 50 से अधिक पौधे उपलब्ध कराने की पहल की गई है। नर्सरी की स्थापना की दिशा में कार्य प्रगति पर है।\n\nयह पहल हरियाली के विस्तार, पर्यावरण संरक्षण और प्रकृति के प्रति सामूहिक जिम्मेदारी की भावना को आगे बढ़ाने का एक प्रयास है। नर्सरी की स्थापना का कार्य अभी प्रगति पर है।\n\nहरियाली की ओर एक छोटा कदम, प्रकृति के नाम।\n\nस्वस्तिक सृजन फाउंडेशन समिति।`
    }
  }
];

export default function Blogs() {
  const [activePost, setActivePost] = useState(null);
  const [language, setLanguage] = useState("en"); // en or hi

  const toggleLanguage = () => {
    setLanguage(prev => prev === "en" ? "hi" : "en");
  };

  return (
    <main className="pt-28 bg-black min-h-screen text-white px-4">
      {/* ===== Header ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto mb-16"
      >
        <div className="flex justify-center items-center gap-4 mb-4">
          <h2 className="text-4xl md:text-5xl font-bold">
            {language === "en" ? "Our Impact Stories" : "हमारी प्रभाव कहानियाँ"}
          </h2>
          <button
            onClick={toggleLanguage}
            className="bg-[#12345A] hover:bg-[#12345A] text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            title={language === "en" ? "Switch to Hindi" : "Switch to English"}
          >
            <Languages size={20} />
            <span className="text-sm font-semibold">{language === "en" ? "हिं" : "EN"}</span>
          </button>
        </div>
        <p className="text-zinc-400">
          {language === "en"
            ? "Stories and historical accounts from the Foundation’s archive. Details should be read with their supporting records."
            : "परिवर्तन, करुणा और सामुदायिक उत्थान की वास्तविक कहानियाँ।"}
        </p>
      </motion.div>

      {/* ===== Blog Grid ===== */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
        {BLOG_POSTS.map((post) => (
          <motion.div
            key={post.id}
            whileHover={{ y: -6 }}
            className="bg-white text-black rounded-2xl overflow-hidden shadow-xl"
          >
            {/* Image */}
            <div className="w-full aspect-[4/3] overflow-hidden">
              <img
                src={post.image}
                alt={post.title[language]}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>

            {/* Content */}
            <div className="p-6">
              <p className="text-sm text-zinc-500 mb-1">{post.date}</p>
              <h3 className="text-xl font-bold mb-2">{post.title[language]}</h3>
              <p className="text-zinc-700 text-sm mb-4">{post.short[language]}</p>

              <button
                onClick={() => setActivePost(post)}
                className="text-[#12345A] font-semibold hover:underline"
              >
                {language === "en" ? "Read More →" : "और पढ़ें →"}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ===== Modal ===== */}
      {activePost && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center px-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white text-black max-w-3xl w-full rounded-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto"
          >
            {/* Close */}
            <button
              onClick={() => setActivePost(null)}
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100"
            >
              <X />
            </button>

            {/* Modal Image */}
            <div className="w-full aspect-[16/9]">
              <img
                src={activePost.image}
                alt={activePost.title[language]}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Modal Content */}
            <div className="p-8">
              <h2 className="text-3xl font-bold mb-2">
                {activePost.title[language]}
              </h2>
              <p className="text-sm text-zinc-500 mb-6">
                {activePost.date}
              </p>
              <p className="text-zinc-700 leading-relaxed whitespace-pre-line">
                {activePost.full[language]}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
}
