import React from 'react';
import { Phone, Send, Instagram, MessageCircle, MapPin, Globe } from 'lucide-react';

export const AboutContact: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <div className="text-center mb-16 animate-in slide-in-from-bottom-4 fade-in duration-700">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6">
          Contact & Support
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          We are dedicated to revolutionizing education quality in Ethiopia. Reach out to the NT-CYBER team for support, school registration, or general inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        {/* Contact Info Card */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 border-b border-slate-100 dark:border-slate-700 pb-4">
            Get in Touch
          </h2>
          
          <div className="space-y-8">
            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Call Us</p>
                <a href="tel:0906703247" className="text-xl font-bold text-slate-900 dark:text-white hover:text-blue-600 transition-colors">
                  0906 70 32 47
                </a>
              </div>
            </div>

            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">SMS Support</p>
                <a href="sms:0906703247" className="text-xl font-bold text-slate-900 dark:text-white hover:text-green-600 transition-colors">
                  0906 70 32 47
                </a>
              </div>
            </div>

            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-sky-50 dark:bg-sky-900/20 rounded-2xl text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform">
                <Send className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Telegram</p>
                <a href="https://t.me/ffqew" target="_blank" rel="noopener noreferrer" className="text-xl font-bold text-slate-900 dark:text-white hover:text-sky-600 transition-colors">
                  @ffqew
                </a>
              </div>
            </div>

            <div className="flex items-center gap-5 group">
              <div className="p-4 bg-pink-50 dark:bg-pink-900/20 rounded-2xl text-pink-600 dark:text-pink-400 group-hover:scale-110 transition-transform">
                <Instagram className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Instagram</p>
                <a href="https://instagram.com/ntcyber_" target="_blank" rel="noopener noreferrer" className="text-xl font-bold text-slate-900 dark:text-white hover:text-pink-600 transition-colors">
                  @ntcyber_
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* About Card */}
        <div className="flex flex-col gap-6">
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-3xl text-white shadow-xl flex-1 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10 transform translate-x-1/3 -translate-y-1/3">
                    <Globe className="w-64 h-64" />
                </div>
                <h2 className="text-3xl font-bold mb-4 relative z-10">About NT-CYBER</h2>
                <p className="text-indigo-100 leading-relaxed mb-6 text-lg relative z-10">
                    NT-CYBER is Ethiopia's premier educational technology provider. We empower secondary schools with secure, anonymous teacher evaluation systems and AI-driven performance analytics.
                </p>
                <div className="mt-auto pt-6 border-t border-white/20 relative z-10">
                    <div className="flex items-center gap-2 text-indigo-200 text-sm font-medium">
                        <MapPin className="w-4 h-4" /> Addis Ababa, Ethiopia
                    </div>
                </div>
            </div>

            <div className="bg-slate-100 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-slate-600 dark:text-slate-400 font-medium">
                    "Elevating Education Quality Through Data."
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};