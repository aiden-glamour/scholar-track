// src/pages/LandingPage.jsx
import React, { useState, useRef, useEffect } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import {
  Users, ClipboardCheck, Award, TrendingUp, Shield,
  CheckCircle, ArrowRight, Sparkles, FileText, Bell, ChevronRight,
  Star, Zap, Globe, Heart, Mail, MapPin, Phone
} from "lucide-react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/common/LoginModal";
import RegisterModal from "../components/common/RegisterModal";

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ animated counter hook â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function useCounter(end, duration = 2000, startOnView = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  useEffect(() => {
    if (!startOnView || !inView) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end, duration, startOnView]);
  return { count, ref };
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const LandingPage = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Smooth entrance on mount / hard reload
  useEffect(() => {
    // Scroll to top on hard reload
    window.scrollTo(0, 0);
    // Trigger fade-in after paint
    requestAnimationFrame(() => setMounted(true));
  }, []);

  return (
    <div
      className={`min-h-screen bg-[#F0FFF0] flex flex-col overflow-x-hidden scroll-smooth transition-opacity duration-700 ease-out ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
    >
      <Navbar
        onLoginClick={() => setIsLoginOpen(true)}
        onRegisterClick={() => setIsRegisterOpen(true)}
      />

      {/* â•â•â•â•â•â•â•â•â•â•â•â• HERO â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section
        ref={heroRef}
        className="relative min-h-svh flex items-center justify-center px-4 sm:px-6 lg:px-12 xl:px-16 pt-24 pb-24 sm:pb-28 overflow-hidden"
      >
        {/* Animated mesh background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-linear-to-br from-emerald-50 via-[#F0FFF0] to-teal-50" />
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 60, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-1/4 -right-1/4 w-[60vw] h-[60vw] max-w-[700px] max-h-[700px] rounded-full bg-linear-to-br from-emerald-200/40 to-teal-200/30 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, -45, 0] }}
            transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-1/4 -left-1/4 w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-linear-to-tr from-cyan-200/30 to-emerald-100/30 blur-3xl"
          />
          <motion.div
            animate={{ y: [0, -40, 0], x: [0, 30, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/3 left-1/2 w-[30vw] h-[30vw] max-w-[400px] max-h-[400px] rounded-full bg-linear-to-r from-emerald-100/20 to-cyan-100/20 blur-2xl"
          />
          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "radial-gradient(circle, #059669 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 max-w-[1440px] mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left column: text */}
            <div className="order-2 lg:order-1 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-[#F0FFF0]/70 backdrop-blur-md rounded-full shadow-md border border-emerald-100 mb-6"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-emerald-700">Trusted by 1,000+ MinSU Scholars</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-[3.5rem] xl:text-7xl font-extrabold leading-[1.1]! tracking-tight text-gray-900 mb-6"
              >
                Your Scholarship&nbsp;
                <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 via-teal-500 to-cyan-500">
                  Journey
                </span>
                <br className="hidden sm:block" />
                {" "}Starts&nbsp;Here
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed"
              >
                ScholarTrack helps Mindoro State University students apply, track, and manage scholarships all from one modern platform.
              </motion.p>

              {/* CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start mb-10"
              >
                <motion.button
                  onClick={() => setIsRegisterOpen(true)}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative inline-flex items-center justify-center gap-2 px-7 py-3.5 sm:py-4 rounded-2xl font-bold text-white bg-linear-to-r from-emerald-600 to-teal-600 shadow-xl shadow-emerald-500/20 hover:shadow-2xl hover:shadow-emerald-500/30 transition-shadow duration-300 text-sm sm:text-base"
                >
                  Get Started
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  <div className="absolute inset-0 rounded-2xl bg-linear-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity -z-10 blur-xl" />
                </motion.button>
                <motion.a
                  href="#features"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 sm:py-4 rounded-2xl font-bold text-gray-700 bg-[#F0FFF0] border border-gray-200 shadow-lg hover:shadow-xl hover:border-emerald-200 hover:text-emerald-700 transition-all duration-300 text-sm sm:text-base"
                >
                  Learn More
                </motion.a>
              </motion.div>

              {/* Social proof mini-stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="flex items-center gap-6 sm:gap-8 justify-center lg:justify-start"
              >
                <div className="flex -space-x-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white shadow-md bg-linear-to-br ${
                      ["from-emerald-400 to-emerald-500", "from-teal-400 to-teal-500", "from-cyan-400 to-cyan-500", "from-emerald-300 to-teal-400"][i]
                    } flex items-center justify-center`}>
                      <span className="text-white text-xs font-bold">{["A", "M", "J", "S"][i]}</span>
                    </div>
                  ))}
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white shadow-md bg-gray-100 flex items-center justify-center text-gray-500 text-xs font-bold">
                    +99
                  </div>
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs sm:text-sm text-gray-500 font-medium">Loved by students</span>
                </div>
              </motion.div>
            </div>

            {/* Right column: hero visual */}
            <motion.div
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8, type: "spring" }}
              className="order-1 lg:order-2 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Main image card */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-900/10 border border-white/50 bg-emerald-50">
                  <img
                    src="https://www.minsu.edu.ph/slider/slides_1.jpg"
                    alt="MinSU Campus"
                    className="w-full aspect-4/3 object-cover"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-emerald-900/30 via-transparent to-transparent" />
                </div>

                {/* Floating notification card */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-[#F0FFF0]/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 p-3 sm:p-4 max-w-[200px] sm:max-w-60"
                >
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 w-10 h-10 rounded-xl bg-linear-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                      <CheckCircle size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-gray-900">Application Approved</p>
                      <p className="text-[10px] sm:text-xs text-gray-500">TDP & TES Scholarship 2026</p>
                    </div>
                  </div>
                </motion.div>

                {/* Floating stats badge */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute -top-3 -right-3 sm:-top-5 sm:-right-5 bg-[#F0FFF0]/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 p-3 sm:p-4"
                >
                  <div className="flex items-center gap-2">
                    <div className="shrink-0 w-9 h-9 rounded-lg bg-linear-to-br from-amber-400 to-orange-400 flex items-center justify-center">
                      <TrendingUp size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-extrabold text-gray-900">98%</p>
                      <p className="text-[10px] sm:text-xs text-gray-500">Success Rate</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 hidden md:flex flex-col items-center gap-2"
        >
          <span className="text-xs font-medium text-emerald-600/60 tracking-wider uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="w-5 h-9 rounded-full border-2 border-emerald-400/50 flex items-start justify-center p-1"
          >
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="w-1.5 h-2 rounded-full bg-emerald-500/70"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â• STATS BANNER â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="relative z-10 -mt-8 sm:-mt-12 mb-8 sm:mb-16 px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-[#F0FFF0]/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-gray-900/5 border border-gray-100 p-6 sm:p-8"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
              <AnimatedStat end={1000} suffix="+" label="Active Scholars" icon={<Users size={20} />} />
              <AnimatedStat end={500} suffix="+" label="Approved Apps" icon={<CheckCircle size={20} />} />
              <AnimatedStat end={98} suffix="%" label="Success Rate" icon={<TrendingUp size={20} />} />
              <AnimatedStat end={5} suffix="+" label="Programs" icon={<Award size={20} />} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â• FEATURES (Bento Grid) â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section id="features" className="relative py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="max-w-[1440px] mx-auto">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16 lg:mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 rounded-full mb-4">
              <Zap size={14} className="text-emerald-600" />
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
              Everything You Need to{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">Succeed</span>
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto">
              A complete toolkit designed for MinSU scholars â€” from application to graduation.
            </p>
          </motion.div>

          {/* Bento grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {/* Large feature card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="sm:col-span-2 lg:col-span-2 group relative bg-linear-to-br from-emerald-600 to-teal-600 rounded-3xl p-8 sm:p-10 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md mb-6">
                  <ClipboardCheck size={28} className="text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">Seamless Application Process</h3>
                <p className="text-emerald-100 text-base sm:text-lg max-w-lg leading-relaxed">
                  Submit scholarship applications quickly with our intuitive, step-by-step guided process. 
                  Upload documents, fill in details, and track your progress in real time.
                </p>
                <div className="flex items-center gap-2 mt-6 text-white/80 group-hover:text-white transition-colors">
                  <span className="text-sm font-semibold">Learn more</span>
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>

            <BentoCard
              icon={<TrendingUp size={24} />}
              title="Real-Time Tracking"
              desc="Monitor your application status from submission to final approval with live updates and notifications."
              gradient="from-amber-50 to-orange-50"
              iconBg="from-amber-500 to-orange-500"
              delay={0.1}
            />
            <BentoCard
              icon={<Shield size={24} />}
              title="Secure & Private"
              desc="Your data is protected with industry-standard encryption and role-based access control."
              gradient="from-blue-50 to-indigo-50"
              iconBg="from-blue-500 to-indigo-500"
              delay={0.2}
            />
            <BentoCard
              icon={<Users size={24} />}
              title="Built for MinSU"
              desc="Purpose-built for Mindoro State University students, staff, and administrators."
              gradient="from-violet-50 to-purple-50"
              iconBg="from-violet-500 to-purple-500"
              delay={0.25}
            />
            <BentoCard
              icon={<Award size={24} />}
              title="Multiple Programs"
              desc="Access TDP, CHED, institutional grants, and more â€” all from a single dashboard."
              gradient="from-rose-50 to-pink-50"
              iconBg="from-rose-500 to-pink-500"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â• HOW IT WORKS â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section id="how-it-works" className="relative py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-12 xl:px-16 bg-linear-to-b from-gray-50 to-[#F0FFF0]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-teal-50 rounded-full mb-4">
              <Sparkles size={14} className="text-teal-600" />
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">How It Works</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
              Three Simple Steps
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              From registration to approval â€” your scholarship journey made easy.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative">
            {/* Connecting line (desktop) */}
            <div className="hidden md:block absolute top-16 left-[16.67%] right-[16.67%] h-0.5 bg-linear-to-r from-emerald-200 via-teal-200 to-cyan-200" />

            <StepCard
              step="01"
              title="Create Your Account"
              desc="Register with your MinSU credentials and complete your student profile in minutes."
              icon={<FileText size={24} />}
              delay={0}
            />
            <StepCard
              step="02"
              title="Submit Application"
              desc="Choose a scholarship program, upload requirements, and submit your application online."
              icon={<ClipboardCheck size={24} />}
              delay={0.15}
            />
            <StepCard
              step="03"
              title="Get Approved"
              desc="Track your status in real time. Receive notifications and access your scholarship benefits."
              icon={<Award size={24} />}
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â• ABOUT â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section id="about" className="relative py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Image side */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-emerald-900/10 bg-emerald-50">
                <img
                  src="/logo.png"
                  alt="MinSU students"
                  className="w-full rounded-3xl object-contain"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-linear-to-tr from-emerald-600/20 to-transparent" />
              </div>
              {/* Accent block */}
              <div className="absolute -z-10 -bottom-4 -right-4 sm:-bottom-6 sm:-right-6 w-full h-full rounded-3xl bg-linear-to-br from-emerald-100 to-teal-100" />
            </motion.div>

            {/* Text side */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 rounded-full mb-4">
                <Globe size={14} className="text-emerald-600" />
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">About</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight leading-tight">
                Empowering MinSU Students to <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">Reach Their Dreams</span>
              </h2>
              <p className="text-base sm:text-lg text-gray-600 mb-6 leading-relaxed">
                ScholarTrack is the official scholarship management system of Mindoro State University. 
                We provide a modern, digital platform that connects students with scholarship opportunities, 
                streamlines paperwork, and ensures transparency throughout the process.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "Fast and paperless application process",
                  "Transparent tracking from submission to approval",
                  "Dedicated support from the scholarship office",
                  "Access to multiple scholarship programs"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5 w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle size={14} className="text-emerald-600" />
                    </div>
                    <span className="text-gray-700 text-sm sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>
              <motion.button
                onClick={() => setIsRegisterOpen(true)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-linear-to-r from-emerald-600 to-teal-600 shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all"
              >
                Join ScholarTrack
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â• CTA â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="relative py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-12 xl:px-16 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-linear-to-br from-emerald-600 via-teal-600 to-cyan-600" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 30, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1/2 -right-1/4 w-[600px] h-[600px] rounded-full bg-white/5 blur-3xl"
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", delay: 0.2 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md mb-8 mx-auto"
            >
              <img src="/book_12944566.png" alt="ScholarTrack" className="w-10 h-10 object-contain" />
            </motion.div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-6 tracking-tight">
              Ready to Start Your Scholarship Journey?
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-emerald-100 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of MinSU students who are already benefiting from our streamlined scholarship management system.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <motion.button
                onClick={() => setIsRegisterOpen(true)}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex items-center justify-center gap-2 bg-[#F0FFF0] text-emerald-700 px-8 py-4 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all text-sm sm:text-base"
              >
                <Sparkles size={18} />
                Apply for Scholarship
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
              <motion.button
                onClick={() => setIsLoginOpen(true)}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/10 backdrop-blur-md transition-all text-sm sm:text-base"
              >
                Sign In to Your Account
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â• FOOTER â•â•â•â•â•â•â•â•â•â•â•â• */}
      <footer className="relative bg-gray-950 text-white pt-16 pb-8 px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="max-w-[1440px] mx-auto">
          {/* Top section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-white/10">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <img src="/minsu-logo.jpg" alt="MinSU Logo" className="h-11 w-11 rounded-full object-contain" />
                <span className="text-xl font-extrabold tracking-tight">ScholarTrack</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                The official scholarship management platform of Mindoro State University. 
                Empowering education through technology.
              </p>
            </div>

            {/* Quick links */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-2.5">
                {["Features", "How It Works", "About"].map((item) => (
                  <li key={item}>
                    <a href={`#${item.toLowerCase().replace(/ /g, "-")}`} className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Support</h4>
              <ul className="space-y-2.5">
                {["Help Center", "Privacy Policy", "Terms of Service"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-gray-400 hover:text-emerald-400 transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-sm text-gray-400">
                  <MapPin size={14} className="text-emerald-500 shrink-0" />
                  <span>Calapan City, Oriental Mindoro</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-400">
                  <Mail size={14} className="text-emerald-500 shrink-0" />
                  <span>scholarships@minsu.edu.ph</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-400">
                  <Phone size={14} className="text-emerald-500 shrink-0" />
                  <span>(043) 288-1234</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8">
            <p className="text-gray-500 text-sm text-center sm:text-left">
              Â© {new Date().getFullYear()} ScholarTrack Â· Mindoro State University
            </p>
            <div className="flex items-center gap-1 text-gray-500 text-sm">
              <span>Made with</span>
              <Heart size={14} className="text-emerald-500 fill-emerald-500" />
              <span>for MinSU scholars</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      <RegisterModal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} />
    </div>
  );
};

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Sub-Components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

const AnimatedStat = ({ end, suffix = "", label, icon }) => {
  const { count, ref } = useCounter(end);
  return (
    <div ref={ref} className="text-center">
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 mb-3">
        {icon}
      </div>
      <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
        {count}{suffix}
      </div>
      <div className="text-xs sm:text-sm text-gray-500 font-medium mt-1">{label}</div>
    </div>
  );
};

const BentoCard = ({ icon, title, desc, gradient, iconBg, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -6, transition: { duration: 0.25 } }}
    className={`group relative bg-linear-to-br ${gradient} rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden`}
  >
    <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gray-900/2 group-hover:scale-150 transition-transform duration-500" />
    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-linear-to-br ${iconBg} text-white mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
      {icon}
    </div>
    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{desc}</p>
  </motion.div>
);

const StepCard = ({ step, title, desc, icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    className="relative text-center group"
  >
    {/* Step number circle */}
    <div className="relative inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F0FFF0] shadow-lg border border-gray-100 mb-6 group-hover:shadow-xl group-hover:scale-105 transition-all duration-300">
      <div className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-lg bg-linear-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md">
        <span className="text-white text-xs font-extrabold">{step}</span>
      </div>
      <div className="text-emerald-600">{icon}</div>
    </div>
    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm sm:text-base text-gray-500 max-w-xs mx-auto leading-relaxed">{desc}</p>
  </motion.div>
);

export default LandingPage;
