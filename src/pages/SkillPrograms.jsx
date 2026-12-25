import { Link } from "@tanstack/react-router";
import { FaTools, FaUserTie, FaHandshake, FaLaptopCode, FaChartLine, FaBookOpen } from "react-icons/fa";
import { IoCheckmarkCircleSharp } from "react-icons/io5";
import PageHero from "../components/PageHero";

export default function SkillPrograms() {
    return (
        <div className="w-full font-inria bg-white">

            {/* ================= HERO ================= */}
            <PageHero
                image="/images/real/community-education-meeting.webp"
                title="Skill & Career Programs"
                subtitle="Bridging the gap between education and employment. Transforming youth into industry-ready professionals."
                hindiSubtitle="कौशल और करियर कार्यक्रम - शिक्षा और रोजगार के बीच की दूरी कम करना।"
                brandBelowTitle={true}
            />

            {/* ================= 1. YOUTH SKILL DEVELOPMENT ================= */}
            <section className="py-24 px-4 bg-white">
                <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    <div className="order-2 md:order-1 relative rounded-2xl overflow-hidden shadow-2xl group">
                        <img
                            src="/images/real/women_empowerment_tailoring.webp"
                            alt="Women receiving tailoring training"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                            <p className="text-white font-bold">Women Empowerment: Tailoring Workshop</p>
                        </div>
                    </div>
                    <div className="order-1 md:order-2">
                        <div className="w-16 h-16 bg-[#12345A]/10 text-[#12345A] rounded-2xl flex items-center justify-center text-3xl mb-6">
                            <FaLaptopCode />
                        </div>
                        <h2 className="text-4xl font-black text-black mb-6">Youth Skill Development</h2>
                        <p className="text-lg text-zinc-600 leading-relaxed mb-6">
                            We engage youth in productive vocational training to ensure they have marketable skills. From digital literacy to technical trades, our programs are designed for the modern economy.
                        </p>
                        <ul className="space-y-4">
                            {[
                                "Digital Literacy & Coding",
                                "Vocational Trades (Repair, Craft)",
                                "English Speaking & Communication",
                                "Financial Literacy"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 font-bold text-zinc-800">
                                    <IoCheckmarkCircleSharp className="text-[#12345A] text-xl" /> {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* ================= 2. CAREER GUIDANCE ================= */}
            <section className="py-24 bg-zinc-900 text-white px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-white font-bold tracking-widest uppercase text-sm mb-4">Finding The Right Path</h2>
                        <h3 className="text-4xl md:text-5xl font-black">Career Guidance</h3>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-zinc-800 p-8 rounded-xl border border-zinc-700">
                            <div className="text-white text-4xl mb-6"><FaChartLine /></div>
                            <h4 className="text-xl font-bold mb-3">Roadmap Planning</h4>
                            <p className="text-zinc-400">Helping students identify their strengths and map out a 5-year career plan aligned with their goals.</p>
                        </div>
                        <div className="bg-zinc-800 p-8 rounded-xl border border-zinc-700">
                            <div className="text-[#12345A] text-4xl mb-6"><FaUserTie /></div>
                            <h4 className="text-xl font-bold mb-3">Mentorship</h4>
                            <p className="text-zinc-400">Connecting youth with industry professionals for 1-on-1 guidance and real-world insights.</p>
                        </div>
                        <div className="bg-zinc-800 p-8 rounded-xl border border-zinc-700">
                            <div className="text-green-500 text-4xl mb-6"><FaBookOpen /></div>
                            <h4 className="text-xl font-bold mb-3">Counseling</h4>
                            <p className="text-zinc-400">Psychometric assessments and counseling to clear confusion and build confidence in career choices.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= 3. EMPLOYABILITY FOCUS ================= */}
            <section className="py-24 px-4 bg-zinc-50">
                <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <div className="w-16 h-16 bg-[#12345A]/10 text-[#12345A] rounded-2xl flex items-center justify-center text-3xl mb-6">
                            <FaHandshake />
                        </div>
                        <h2 className="text-4xl font-black text-black mb-6">Employability Focus</h2>
                        <p className="text-lg text-zinc-600 leading-relaxed mb-6">
                            It's not just about learning; it's about earning. We bridge the "last mile" gap to help our students secure dignity and financial independence.
                        </p>
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-[#12345A]">
                                <h4 className="text-xl font-bold mb-2">Job Readiness</h4>
                                <p className="text-zinc-600 text-sm">Resume building, mock interviews, and corporate etiquette training.</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-black">
                                <h4 className="text-xl font-bold mb-2">Placements</h4>
                                <p className="text-zinc-600 text-sm">Direct linkage with local businesses and corporate partners for internships and jobs.</p>
                            </div>
                        </div>
                    </div>
                    <figure className="overflow-hidden rounded-2xl bg-white shadow-lg">
                        <img
                            src="/images/real/computer-donation-clean-v2.webp"
                            alt="Computer equipment supporting digital learning opportunities"
                            loading="lazy"
                            className="h-full min-h-[400px] w-full object-cover"
                        />
                        <figcaption className="px-5 py-4 text-sm font-bold text-zinc-700">
                            Digital skills & learning access · प्रतीकात्मक संदर्भ
                        </figcaption>
                    </figure>
                </div>
            </section>

            {/* ================= RURAL LIVELIHOOD TRAINING ================= */}
            <section className="bg-[#F7FAF8] px-4 py-20">
                <div className="mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-3xl border border-[#DCE9E1] bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
                    <div className="overflow-hidden rounded-2xl bg-[#EAF0F6]">
                        <img src="/images/real/sonauri-livelihood-training.webp" alt="Livelihood training session with rural families in Sonauri, Rewa" loading="lazy" className="h-full min-h-64 w-full object-cover" />
                    </div>
                    <div>
                        <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#176447]">Rural Skill Development · Rewa</p>
                        <h2 className="mt-3 text-3xl font-black text-[#12345A] md:text-4xl">कौशल विकास से स्वरोजगार तक</h2>
                        <p className="mt-2 text-lg font-bold text-[#176447]">मशरूम की खेती एवं गोबर आधारित स्वरोजगार प्रशिक्षण</p>
                        <p className="mt-4 leading-8 text-zinc-700">ग्राम सोनौरी, जिला रीवा में स्वस्तिक सृजन फाउंडेशन समिति द्वारा ग्रामीण परिवारों को मशरूम की खेती एवं गोबर आधारित स्वरोजगार के संबंध में प्रशिक्षण और मार्गदर्शन दिया गया।</p>
                        <p className="mt-3 leading-8 text-zinc-700">इस पहल का उद्देश्य महिलाओं, बेटियों, युवाओं और ग्रामीण परिवारों को नए कौशल से परिचित कराना तथा स्थानीय संसाधनों के आधार पर स्वरोजगार के अवसर तलाशने के लिए प्रोत्साहित करना है।</p>
                        <div className="mt-5 rounded-xl bg-[#EAF0F6] p-4 text-sm font-bold text-[#12345A]">स्थान: ग्राम सोनौरी, जिला रीवा, मध्य प्रदेश</div>
                        <Link to="/Blog" className="mt-6 inline-flex items-center gap-2 font-extrabold text-[#176447] hover:underline">कार्यक्रम का पूरा विवरण पढ़ें →</Link>
                    </div>
                </div>
            </section>

            {/* ================= CTA ================= */}
            <section className="py-20 bg-[#12345A] text-white text-center px-4">
                <h2 className="text-3xl font-black mb-4">
                    Ready to Upskill?
                </h2>
                <p className="mb-6 text-lg font-medium">
                    Join our next batch of skill development programs.
                </p>
                <Link to="/Contact">
                    <button className="bg-white text-[#12345A] px-8 py-3 font-bold hover:bg-zinc-200 transition">
                        Apply for Training
                    </button>
                </Link>
            </section>

        </div>
    );
}
