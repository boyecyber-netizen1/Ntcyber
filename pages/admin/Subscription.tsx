import React, { useContext } from 'react';
import { SchoolContext } from '../../App';
import { CheckCircle, CreditCard, Download, ShieldCheck } from 'lucide-react';

export const Subscription: React.FC = () => {
  const { school } = useContext(SchoolContext);

  if (!school) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-start mb-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Subscription Management</h1>
                <p className="text-slate-500 dark:text-slate-400">Manage your school's billing and plan details.</p>
            </div>
            <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-bold text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Active
            </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 mb-8">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-4">Current Plan</h3>
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white capitalize">{school.plan} Plan</p>
                    <p className="text-sm text-slate-500 mt-1">Renews on Jan 15, 2025</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{school.plan === 'premium' ? '4,000 ETB' : '0 ETB'}</p>
                    <p className="text-sm text-slate-500">per year</p>
                </div>
            </div>
        </div>

        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Payment & Renewal Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">T</div>
                    <div>
                        <p className="font-bold text-slate-900 dark:text-white">Telebirr</p>
                        <p className="text-xs text-slate-500">Mobile Money</p>
                    </div>
                </div>
                <p className="text-sm font-mono bg-white dark:bg-slate-800 p-2 rounded border border-slate-200 dark:border-slate-700 text-center select-all">0906703247</p>
            </div>
            <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-700 font-bold">A</div>
                    <div>
                        <p className="font-bold text-slate-900 dark:text-white">Bank of Abyssinia</p>
                        <p className="text-xs text-slate-500">Direct Deposit</p>
                    </div>
                </div>
                <p className="text-sm font-mono bg-white dark:bg-slate-800 p-2 rounded border border-slate-200 dark:border-slate-700 text-center select-all">238326591</p>
            </div>
        </div>

        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Invoice History</h3>
        <div className="space-y-2">
            {[1, 2].map((i) => (
                <div key={i} className="flex justify-between items-center p-4 border border-slate-100 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded text-slate-500">
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-medium text-slate-900 dark:text-white">Yearly Subscription</p>
                            <p className="text-xs text-slate-500">Jan {15 - i}, 2024</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-slate-900 dark:text-white">4,000 ETB</span>
                        <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                            <Download className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};