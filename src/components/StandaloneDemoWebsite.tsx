import React, { useState } from 'react';
import { 
  Phone, MessageSquare, Star, CheckCircle, Clock, MapPin, 
  Calendar, ShieldCheck, Award, ChevronRight, Globe, Send, X, ExternalLink, Sparkles
} from 'lucide-react';
import { Lead } from '../types';
import { detectIndustry, getDemoWebsiteUrl } from '../utils/websiteProposalGenerator';

interface StandaloneDemoWebsiteProps {
  lead?: Lead | null;
  demoKey?: string;
  onExitPreview?: () => void;
}

export default function StandaloneDemoWebsite({ lead: providedLead, demoKey, onExitPreview }: StandaloneDemoWebsiteProps) {
  // Parse URL fallback if lead not passed directly
  const urlParams = new URLSearchParams(window.location.search);
  const paramName = urlParams.get('name') || urlParams.get('demo') || demoKey || 'Premier Local Services';
  const paramCity = urlParams.get('city') || 'Local Area';
  const paramType = urlParams.get('type') || 'Professional Services';

  // Fallback lead structure
  const lead: Lead = providedLead || {
    id: demoKey || 'demo-12093',
    userId: 'system',
    name: decodeURIComponent(paramName.replace(/-/g, ' ')),
    address: `${paramCity}, Local Service Area`,
    phone: urlParams.get('phone') || '+1 (555) 382-9102',
    rating: 4.9,
    reviews: 84,
    website: '',
    mapsUrl: 'https://maps.google.com',
    status: 'new',
    latitude: 0,
    longitude: 0,
    category: paramType,
    ownerName: 'Business Owner',
    createdAt: new Date().toISOString()
  };

  const spec = detectIndustry(lead);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setBookingModalOpen(false);
      setContactName('');
      setContactPhone('');
      setContactMessage('');
    }, 3500);
  };

  const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');
  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : `https://wa.me/?text=Hi%20${encodeURIComponent(lead.name)}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 relative">
      
      {/* Agency Top Demo Ribbon Notice */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/80 px-4 py-2.5 sticky top-0 z-50 shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-slate-200">
            <strong>SZ-SOLUTIONS LIVE PREVIEW CONCEPT:</strong> <span className="text-cyan-300 font-bold">{lead.name}</span>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="https://calendly.com/sz-solutions/website-consultation"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-lg transition flex items-center gap-1.5 shadow"
          >
            <Calendar className="w-3.5 h-3.5" /> Book Website Consultation
          </a>
          {onExitPreview && (
            <button
              onClick={onExitPreview}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-600 transition text-[11px]"
            >
              Exit Demo
            </button>
          )}
        </div>
      </div>

      {/* Main Website Header Bar */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-[41px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-cyan-500/20">
              {lead.name.charAt(0)}
            </div>
            <div>
              <h1 className="font-bold text-white text-base sm:text-lg leading-tight tracking-tight">
                {lead.name}
              </h1>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <div className="flex text-amber-400">
                  {'★'.repeat(Math.floor(lead.rating || 5))}
                </div>
                <span className="font-mono text-[11px] text-amber-300 font-bold">{lead.rating || '4.9'}</span>
                <span>({lead.reviews || '84'} Google Reviews)</span>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#services" className="hover:text-cyan-400 transition">Services</a>
            <a href="#about" className="hover:text-cyan-400 transition">About Us</a>
            <a href="#gallery" className="hover:text-cyan-400 transition">Gallery</a>
            <a href="#testimonials" className="hover:text-cyan-400 transition">Reviews</a>
            <a href="#contact" className="hover:text-cyan-400 transition">Contact</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${cleanPhone}`}
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lead.phone || 'Call Now'}</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-500/20"
            >
              <MessageSquare className="w-4 h-4 fill-slate-950" />
              <span>WhatsApp Chat</span>
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative py-20 px-4 sm:px-6 overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
        
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            Top Rated Local Provider in {lead.address ? lead.address.split(',')[0] : 'Your Area'}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
            "{spec.heroHeadline}"
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {spec.heroSubheadline}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => { setSelectedService(spec.sampleServices[0]); setBookingModalOpen(true); }}
              className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-xl text-sm transition shadow-xl shadow-cyan-500/25 flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4" /> Book Appointment Online
            </button>

            <a
              href={`tel:${cleanPhone}`}
              className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm border border-slate-700 transition flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-emerald-400" /> Direct Phone Enquiry
            </a>
          </div>

          {/* Quick Stats Strip */}
          <div className="pt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto font-mono text-xs">
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl text-center">
              <span className="block text-2xl font-bold text-amber-400">{lead.rating || '4.9'} ★</span>
              <span className="text-slate-400 text-[11px]">Google Rating</span>
            </div>
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl text-center">
              <span className="block text-2xl font-bold text-cyan-400">{lead.reviews || '80'}+</span>
              <span className="text-slate-400 text-[11px]">Verified Reviews</span>
            </div>
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl text-center">
              <span className="block text-2xl font-bold text-emerald-400">100%</span>
              <span className="text-slate-400 text-[11px]">Satisfaction Guarantee</span>
            </div>
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl text-center">
              <span className="block text-2xl font-bold text-indigo-400">24/7</span>
              <span className="text-slate-400 text-[11px]">Emergency Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-16 px-4 sm:px-6 bg-slate-900/50 border-t border-slate-800">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Comprehensive Portfolio</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Our Core Professional Services</h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">Tailored service solutions delivered with precision and guaranteed workmanship.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {spec.sampleServices.map((svc, i) => (
              <div 
                key={i} 
                className="p-6 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl transition space-y-4 flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-black">
                    0{i + 1}
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">{svc}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Customized {svc.toLowerCase()} tailored specifically for your residential or commercial needs in {lead.address || 'your local area'}.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-400">Estimate available</span>
                  <button
                    onClick={() => { setSelectedService(svc); setBookingModalOpen(true); }}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                  >
                    Request Quote <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT & CREDENTIALS SECTION */}
      <section id="about" className="py-16 px-4 sm:px-6 bg-slate-950 border-t border-slate-800">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">Trusted Local Reputation</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              Why Clients in {lead.address ? lead.address.split(',')[0] : 'Your City'} Rely On {lead.name}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              For years, {lead.name} has maintained a premier reputation across the local area. With over {lead.reviews || 80} verified client ratings and an average score of {lead.rating || 4.9} stars, our priority is always prompt service, clear pricing, and total customer satisfaction.
            </p>

            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Fully Licensed, Insured & Verified Local Technicians</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Upfront transparent pricing with zero surprise charges</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Modern equipment & industry-certified service standards</span>
              </li>
            </ul>
          </div>

          <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-slate-950 text-2xl font-black mx-auto shadow-lg">
              ★
            </div>
            <div className="space-y-1">
              <span className="text-2xl font-black text-white">{lead.rating || '4.9'} out of 5.0 Stars</span>
              <p className="text-xs text-slate-400">Based on {lead.reviews || '84'} verified customer reviews on Google Maps</p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="block py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition"
            >
              Chat Directly on WhatsApp →
            </a>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section id="testimonials" className="py-16 px-4 sm:px-6 bg-slate-900/30 border-t border-slate-800">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono text-amber-400 uppercase tracking-widest font-bold">Verified Feedback</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">What Local Clients Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
              <div className="flex text-amber-400 text-sm">★★★★★</div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "Outstanding work from {lead.name}! They responded quickly, gave a clear breakdown of the job, and completed everything ahead of schedule. Highly recommend!"
              </p>
              <div className="text-xs font-bold text-white">— Verified Local Client, {lead.address ? lead.address.split(',')[0] : 'Local Area'}</div>
            </div>

            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
              <div className="flex text-amber-400 text-sm">★★★★★</div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "Professional, polite, and very knowledgeable. It is hard to find dependable service providers these days, but {lead.name} exceeded our expectations."
              </p>
              <div className="text-xs font-bold text-white">— Verified Business Partner</div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT & APPOINTMENT FORM SECTION */}
      <section id="contact" className="py-16 px-4 sm:px-6 bg-slate-950 border-t border-slate-800">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">24/7 Service Booking</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Schedule an Appointment or Request Information</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Fill out the form to request a prompt callback or schedule your appointment directly with our local office.
            </p>

            <div className="space-y-3 font-mono text-xs text-slate-300">
              <div className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{lead.address || 'Local Office Headquarters'}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{lead.phone || 'Direct Customer Hotline'}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Mon - Sat: 8:00 AM - 6:00 PM (Emergency 24/7)</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
            <h3 className="text-base font-bold text-white">Send Direct Message</h3>
            {formSubmitted ? (
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                <span className="font-bold text-emerald-300 block">Enquiry Received!</span>
                <p className="text-xs text-slate-300">Our office team will contact you within 15 minutes.</p>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +1 (555) 000-0000"
                    value={contactPhone}
                    onChange={e => setContactPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Service Details / Questions</label>
                  <textarea
                    rows={3}
                    placeholder="Brief description of required services..."
                    value={contactMessage}
                    onChange={e => setContactMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black rounded-xl hover:from-cyan-400 hover:to-blue-500 transition shadow-lg cursor-pointer"
                >
                  Submit Service Request →
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER WITH MANDATORY NOTICE */}
      <footer className="bg-slate-950 border-t border-slate-800/80 py-8 px-4 text-center font-mono text-xs space-y-3 text-slate-400">
        <div className="max-w-4xl mx-auto space-y-2">
          <p className="text-slate-300 font-bold">
            © {new Date().getFullYear()} {lead.name}. All Rights Reserved.
          </p>
          <p className="text-[11px] text-cyan-400/90 font-mono bg-slate-900 border border-slate-800 py-2.5 px-4 rounded-xl max-w-2xl mx-auto">
            This AI-generated website preview was prepared by <strong>SZ-SOLUTIONS</strong> exclusively for your business.
          </p>
        </div>
      </footer>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 bg-slate-900/95 border-t border-slate-800 p-3 z-40 flex items-center justify-around gap-2 font-mono text-xs">
        <a
          href={`tel:${cleanPhone}`}
          className="flex-1 py-2.5 bg-slate-800 text-slate-200 font-bold rounded-xl text-center border border-slate-700 flex items-center justify-center gap-1.5"
        >
          <Phone className="w-3.5 h-3.5 text-emerald-400" /> Call Office
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl text-center flex items-center justify-center gap-1.5"
        >
          <MessageSquare className="w-3.5 h-3.5 fill-slate-950" /> WhatsApp
        </a>
      </div>

      {/* BOOKING MODAL */}
      {bookingModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 font-mono text-xs relative">
            <button
              onClick={() => setBookingModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white">Book Appointment: {selectedService || 'General Consultation'}</h3>
            <p className="text-slate-400 text-[11px]">Select your preferred date & time for {lead.name}.</p>

            {formSubmitted ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center text-emerald-300">
                ✓ Booking confirmed!
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-3">
                <div>
                  <label className="block text-slate-400 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="Phone"
                    value={contactPhone}
                    onChange={e => setContactPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition"
                >
                  Confirm Booking Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
