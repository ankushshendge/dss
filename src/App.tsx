/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layout, 
  Smartphone, 
  Code2, 
  BarChart3, 
  Megaphone, 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  Menu, 
  X, 
  ArrowRight,
  Github,
  Linkedin,
  Twitter,
  ChevronRight,
  MessageSquare,
  Send,
  Loader2,
  Sparkles,
  Trash2,
  Mic,
  MicOff
} from 'lucide-react';
import Markdown from 'react-markdown';
import { TEAM_MEMBERS, SERVICES, CONTACT_INFO } from './constants';
import { cn } from './lib/utils';

const ICON_MAP = {
  Layout,
  Smartphone,
  Code2,
  BarChart3,
  Megaphone
};

const Logo = ({ className = "" }: { className?: string }) => (
  <div className={cn("flex items-center gap-2", className)}>
    <svg viewBox="0 0 240 180" className="w-12 h-12" xmlns="http://www.w3.org/2000/svg">
      {/* Three overlapping clouds/bubbles */}
      <g opacity="0.9">
        <path d="M40 90C40 60 70 40 100 40C110 40 120 45 130 50C140 40 165 40 180 60C210 60 215 100 190 125C180 135 160 140 145 140C155 160 140 175 120 170C115 170 110 165 110 160L110 140C90 145 60 145 45 130C35 120 35 100 40 90Z" fill="#001272" />
        <path d="M120 50C120 20 150 10 175 10C210 10 220 50 195 70C215 80 210 120 180 120C170 120 160 115 155 110C150 125 125 125 115 110C105 100 105 70 120 50Z" fill="#2ab4cf" opacity="0.8" />
        <path d="M160 85C160 70 175 60 190 60C215 60 225 90 210 110C225 120 220 150 195 155C185 155 175 150 170 145C165 155 145 155 135 145C125 135 135 100 160 85Z" fill="#a6ce39" opacity="0.8" />
      </g>
      
      {/* Circuit lines */}
      <g strokeWidth="5" strokeLinecap="round">
        <line x1="105" y1="75" x2="105" y2="130" stroke="white" />
        <circle cx="105" cy="70" r="7" fill="white" />
        
        <line x1="125" y1="100" x2="125" y2="170" stroke="#fbb03b" />
        <circle cx="125" cy="95" r="7" fill="#fbb03b" />
        
        <line x1="145" y1="85" x2="145" y2="140" stroke="#3b8d6d" />
        <circle cx="145" cy="80" r="7" fill="#3b8d6d" />

        <line x1="165" y1="95" x2="165" y2="155" stroke="#2ab4cf" />
        <circle cx="165" cy="90" r="7" fill="#2ab4cf" />
      </g>
      <circle cx="105" cy="190" r="12" fill="#3b8d6d" />
    </svg>
    <div className="flex flex-col leading-[0.9]">
      <div className="flex font-display font-bold text-[28px] tracking-tight">
        <span className="text-brand-blue">DREEM</span>
        <span className="text-brand-green">WALL</span>
      </div>
      <span className="text-[9px] font-bold tracking-[0.25em] text-brand-grey uppercase italic">Software Solutions</span>
    </div>
  </div>
);

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Assistant State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>(() => {
    const saved = localStorage.getItem('dreemwall_chat_history');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error parsing chat history:", e);
      return [];
    }
  });
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setChatInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        alert("Speech Recognition is not supported in this browser.");
        return;
      }
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    localStorage.setItem('dreemwall_chat_history', JSON.stringify(chatMessages));
    if (isChatOpen) {
      scrollToBottom();
    }
  }, [chatMessages, isChatOpen]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isTyping) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMsg }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Error connecting to the AI assistant. Please try again.");
      }

      const aiText = data.text || "I'm sorry, I couldn't process that request.";
      setChatMessages(prev => [...prev, { role: 'ai', text: aiText }]);
    } catch (error) {
      console.error("Chat Error:", error);
      const errMsg = error instanceof Error
        ? error.message
        : "Error connecting to the AI assistant. Please try again.";
      setChatMessages(prev => [...prev, { role: 'ai', text: errMsg }]);
    } finally {
      setIsTyping(false);
    }
  };

  const navLinks = [
    { title: 'Home', href: '#home' },
    { title: 'About', href: '#about' },
    { title: 'Services', href: '#services' },
    { title: 'Team', href: '#team' },
    { title: 'Contact', href: '#contact' },
  ];

  return (
    <div className="min-h-screen font-sans selection:bg-brand-blue/10">
      {/* Header */}
      <header 
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 px-6 lg:px-12",
          isScrolled ? "py-3 bg-white/80 backdrop-blur-md shadow-sm" : "py-6 bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a 
                key={link.title}
                href={link.href}
                className="text-sm font-medium text-gray-600 hover:text-brand-blue transition-colors"
              >
                {link.title}
              </a>
            ))}
            <a 
              href="#contact"
              className="bg-brand-blue text-white px-6 py-2.5 rounded-full text-sm font-bold hover:shadow-lg hover:shadow-brand-blue/20 transition-all active:scale-95"
            >
              Get a Quote
            </a>
          </nav>

          <button 
            className="md:hidden p-2 text-gray-600"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-[60] bg-white p-8 flex flex-col"
          >
            <div className="flex items-center justify-between mb-12">
              <Logo />
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <a 
                  key={link.title}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-2xl font-display font-bold text-gray-900"
                >
                  {link.title}
                </a>
              ))}
            </div>
            <div className="mt-auto pt-8 border-t border-gray-100 flex flex-col gap-4">
              <div className="flex items-center gap-3 text-gray-600">
                <Phone size={18} />
                <span>{CONTACT_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Mail size={18} className="shrink-0" />
                <span className="text-sm break-all">{CONTACT_INFO.email}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {/* Hero Section */}
        <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-gradient-to-b from-brand-blue/5 to-white">
          <div className="absolute inset-0 z-0">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-teal/10 rounded-full blur-[100px] animate-float" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-lime/10 rounded-full blur-[100px]" style={{ animationDelay: '2s' }} />
          </div>

          <div className="container max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-blue/10 text-brand-blue rounded-full text-xs font-bold mb-6">
                  <div className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
                  Now Serving Global Clients
                </div>
                <h1 className="text-5xl lg:text-7xl font-display font-bold leading-[1.1] mb-6">
                  Transforming <span className="text-brand-blue">Dreams</span> into <span className="text-brand-teal text-gradient">Digital Reality</span>
                </h1>
                <p className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed">
                  We are a premium software solution provider specializing in web development, application design, and data-driven strategies to scale your business.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a 
                    href="#services"
                    className="bg-brand-blue text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-brand-blue/30 transition-all active:scale-95 text-lg"
                  >
                    Our Services <ArrowRight size={20} />
                  </a>
                  <a 
                    href="#contact"
                    className="bg-white border-2 border-gray-100 text-gray-900 px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all active:scale-95 text-lg"
                  >
                    Contact Us
                  </a>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative"
              >
                <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
                  <img 
                    src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800" 
                    alt="Digital Business" 
                    className="w-full aspect-video lg:aspect-square object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-blue/40 to-transparent" />
                </div>
                
                {/* Floating Stats */}
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl z-20 border border-gray-100 hidden sm:block">
                  <div className="flex items-center gap-4">
                    <div className="bg-brand-green/10 p-3 rounded-2xl text-brand-green">
                      <Code2 size={24} />
                    </div>
                    <div>
                      <div className="text-2xl font-bold font-display">100+</div>
                      <div className="text-xs text-brand-grey font-medium uppercase tracking-wider">Projects Delivered</div>
                    </div>
                  </div>
                </div>

                <div className="absolute -top-6 -right-6 bg-white p-6 rounded-3xl shadow-xl z-20 border border-gray-100 hidden sm:block">
                  <div className="flex items-center gap-4">
                    <div className="bg-brand-orange/10 p-3 rounded-2xl text-brand-orange">
                      <BarChart3 size={24} />
                    </div>
                    <div>
                      <div className="text-2xl font-bold font-display">99%</div>
                      <div className="text-xs text-brand-grey font-medium uppercase tracking-wider">Client Satisfaction</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-24 bg-white">
          <div className="container max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-brand-blue font-bold tracking-widest uppercase text-sm mb-4">Our Expertise</h2>
              <h3 className="text-4xl lg:text-5xl font-display font-bold mb-6">Innovative Solutions for Every Digital Challenge</h3>
              <p className="text-gray-500 text-lg">We combine creativity with technical excellence to deliver robust software solutions that drive growth.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {SERVICES.map((service, index) => {
                const Icon = ICON_MAP[service.icon as keyof typeof ICON_MAP];
                return (
                  <motion.div
                    key={service.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:bg-brand-blue hover:scale-[1.02] transition-all duration-500"
                  >
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-brand-blue mb-6 shadow-sm group-hover:bg-brand-blue/20 group-hover:text-white transition-colors">
                      <Icon size={28} />
                    </div>
                    <h4 className="text-xl font-bold font-display mb-4 group-hover:text-white transition-colors">{service.title}</h4>
                    <p className="text-gray-500 group-hover:text-white/80 transition-colors leading-relaxed">
                      {service.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-24 bg-gray-50 overflow-hidden">
          <div className="container max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="relative">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <img 
                      src="https://images.unsplash.com/photo-1522071823991-b59eaa5f3981?auto=format&fit=crop&q=80&w=400" 
                      className="rounded-3xl w-full h-64 object-cover" 
                      alt="Team"
                    />
                    <div className="bg-brand-blue p-8 rounded-3xl text-white">
                      <div className="text-4xl font-bold font-display mb-1">5+</div>
                      <div className="text-sm font-medium opacity-80">Years Excellence</div>
                    </div>
                  </div>
                  <div className="space-y-4 pt-12">
                    <div className="bg-brand-teal p-8 rounded-3xl text-white">
                      <div className="text-4xl font-bold font-display mb-1">50+</div>
                      <div className="text-sm font-medium opacity-80">Tech Stack</div>
                    </div>
                    <img 
                      src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=400" 
                      className="rounded-3xl w-full h-64 object-cover" 
                      alt="Work"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-brand-blue font-bold tracking-widest uppercase text-sm mb-4 text-center lg:text-left">Who We Are</h2>
                <h3 className="text-4xl lg:text-5xl font-display font-bold mb-6 text-center lg:text-left">Your Strategic Partner in the Digital Age</h3>
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  Dreemwall Software Solutions is a Pune-based powerhouse of innovation. We don't just build software; we build the future. Our team consists of expert developers, visionary designers, and data wizards dedicated to pushing the boundaries of what's possible.
                </p>
                <div className="space-y-6">
                  {[
                    "Client-Centric Development Approach",
                    "A-Grade Security and Scalability",
                    "Post-Deployment 24/7 Support",
                    "Innovative & Future-Ready Tech"
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-4">
                      <div className="w-6 h-6 rounded-full bg-brand-green/20 flex items-center justify-center text-brand-green">
                        <ChevronRight size={14} />
                      </div>
                      <span className="font-semibold text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section id="team" className="py-24 bg-white">
          <div className="container max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-brand-blue font-bold tracking-widest uppercase text-sm mb-4">Our Leadership</h2>
              <h3 className="text-4xl lg:text-5xl font-display font-bold mb-6">Meet the Visionaries Behind Dreemwall</h3>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              {TEAM_MEMBERS.map((member, index) => (
                <motion.div 
                  key={member.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="relative rounded-[2.5rem] overflow-hidden mb-6 aspect-[4/5] shadow-lg grayscale group-hover:grayscale-0 transition-all duration-500">
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-x-4 bottom-4 glass-card p-4 rounded-2xl translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 flex justify-center gap-4">
                      <a href="#" className="p-2 hover:text-brand-blue transition-colors"><Twitter size={18} /></a>
                      <a href="#" className="p-2 hover:text-brand-blue transition-colors"><Linkedin size={18} /></a>
                      <a href="#" className="p-2 hover:text-brand-blue transition-colors"><Github size={18} /></a>
                    </div>
                  </div>
                  <div className="text-center">
                    <h4 className="text-2xl font-bold font-display mb-1">{member.name}</h4>
                    <p className="text-brand-blue font-semibold text-sm uppercase tracking-wider">{member.role}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-16 text-center">
              <a 
                href="#services" 
                className="text-brand-blue font-bold hover:underline inline-flex items-center gap-2 group transition-all"
              >
                Learn more about our services
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-24 bg-brand-blue relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] border-[50px] border-white rounded-full translate-x-1/2 -translate-y-1/2" />
          </div>

          <div className="container max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
            <div className="grid lg:grid-cols-[1fr_400px] gap-16">
              <div className="text-white">
                <h2 className="text-brand-teal font-bold tracking-widest uppercase text-sm mb-4">Contact Us</h2>
                <h3 className="text-4xl lg:text-6xl font-display font-bold mb-12">Let's Discuss Your Next Big Idea</h3>
                
                <div className="grid sm:grid-cols-2 gap-8 text-white/90">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                      <Phone size={24} />
                    </div>
                    <div>
                      <div className="text-sm font-bold uppercase tracking-wider mb-1 opacity-60">Call Us</div>
                      <div className="text-xl font-bold">{CONTACT_INFO.phone}</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                      <Mail size={24} />
                    </div>
                    <div>
                      <div className="text-sm font-bold uppercase tracking-wider mb-1 opacity-60">Email</div>
                      <div className="text-lg font-bold break-all">{CONTACT_INFO.email}</div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <div className="text-sm font-bold uppercase tracking-wider mb-1 opacity-60">Visit Us</div>
                      <div className="text-lg font-bold">{CONTACT_INFO.address}</div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                      <Globe size={24} />
                    </div>
                    <div>
                      <div className="text-sm font-bold uppercase tracking-wider mb-1 opacity-60">Web</div>
                      <div className="text-lg font-bold">{CONTACT_INFO.website}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 lg:p-10 rounded-[3rem] shadow-2xl">
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div>
                    <label className="block text-sm font-bold mb-2">Name</label>
                    <input type="text" className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-blue outline-none" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">Email</label>
                    <input type="email" className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-blue outline-none" placeholder="john@example.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">Message</label>
                    <textarea className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-blue outline-none min-h-[120px]" placeholder="Tell us about your project..." defaultValue={""} />
                  </div>
                  <button className="w-full bg-brand-blue text-white py-4 rounded-2xl font-bold text-lg hover:shadow-xl transition-all active:scale-95">
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Chat Button */}
      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-brand-blue text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95 z-40 group"
      >
        <div className="absolute -top-12 right-0 bg-white text-brand-blue px-3 py-1 rounded-full text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-brand-blue/10" id="chat-tooltip">
          Ask Dreemwall AI
        </div>
        <Sparkles size={28} id="chat-icon" />
      </button>

      {/* AI Assistant Sidebar/Drawer */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
              id="chat-overlay"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
              id="chat-window"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-brand-blue text-white" id="chat-header">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold">Dreemwall Assistant</h3>
                    <p className="text-[10px] text-brand-teal uppercase tracking-widest font-bold">Powered by Gemini</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      if (confirm('Clear chat history?')) {
                        setChatMessages([]);
                        localStorage.removeItem('dreemwall_chat_history');
                      }
                    }}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    title="Clear history"
                  >
                    <Trash2 size={20} />
                  </button>
                  <button 
                    onClick={() => setIsChatOpen(false)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    id="close-chat"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6" id="chat-messages">
                {chatMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
                    <div className="w-20 h-20 bg-brand-blue/5 text-brand-blue rounded-3xl flex items-center justify-center animate-float">
                      <MessageSquare size={40} />
                    </div>
                    <div>
                      <h4 className="font-bold text-xl text-gray-900">How can I help you today?</h4>
                      <p className="text-sm text-gray-500 mt-2">Ask me about LLMs, our software services, or technical insights.</p>
                    </div>
                    <div className="grid grid-cols-1 gap-2 w-full">
                      {[
                        "What are LLMs?",
                        "How do Transformers work?",
                        "Tell me about Dreemwall services",
                        "Website development process"
                      ].map(q => (
                        <button 
                          key={q}
                          onClick={() => setChatInput(q)}
                          className="text-xs p-4 bg-gray-50 hover:bg-brand-blue/5 hover:text-brand-blue rounded-2xl border border-gray-100 transition-all text-left font-semibold"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i}
                    className={cn(
                      "flex flex-col max-w-[85%]",
                      msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                    )}
                  >
                    <div className={cn(
                      "p-4 rounded-2xl text-sm leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-brand-blue text-white rounded-tr-none shadow-lg shadow-brand-blue/20" 
                        : "bg-gray-100 text-gray-800 rounded-tl-none font-medium"
                    )}>
                      {msg.role === 'ai' ? (
                        <div className="markdown-body">
                          <Markdown>{msg.text}</Markdown>
                        </div>
                      ) : msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-bold">
                      {msg.role === 'user' ? 'You' : 'Dreemwall AI'}
                    </span>
                  </motion.div>
                ))}
                {isTyping && (
                  <div className="flex items-center gap-3 text-brand-blue">
                    <Loader2 className="animate-spin" size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">Thinking...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50/50" id="chat-input-container">
                <form onSubmit={handleSendMessage} className="relative">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 pr-24 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent transition-all"
                    id="chat-input-field"
                  />
                  <div className="absolute right-2 top-2 bottom-2 flex gap-2">
                    <button 
                      type="button"
                      onClick={toggleListening}
                      className={cn(
                        "p-3 rounded-xl transition-all shadow-sm",
                        isListening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      )}
                      id="voice-input"
                    >
                      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                    <button 
                      type="submit"
                      disabled={!chatInput.trim() || isTyping}
                      className="bg-brand-blue text-white p-3 rounded-xl hover:bg-brand-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-md"
                      id="send-message"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-gray-100 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <Logo />
          <nav className="flex items-center gap-6 text-sm font-medium text-gray-500">
            <a href="#" className="hover:text-brand-blue transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-brand-blue transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-brand-blue transition-colors">Careers</a>
          </nav>
          <p className="text-gray-400 text-sm italic">
            © {new Date().getFullYear()} Dreemwall Software Solutions. Elevating Businesses.
          </p>
        </div>
      </footer>
    </div>
  );
}
