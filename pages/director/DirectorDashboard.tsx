import React, { useContext, useEffect, useState } from 'react';
import { SchoolContext, AuthContext } from '../../App';
import { api } from '../../services/api';
import { Users, TrendingUp, DollarSign, ShieldCheck, Download, Award } from 'lucide-react';

export const DirectorDashboard: React.FC = () => {
  const { school } = useContext(SchoolContext);
  const { authState } = useContext(AuthContext);
  const [stats, setStats] = useState<any>(null);
  
  useEffect(() => {
    if (school) {
        api.getSchoolAnalytics(school.id).then(setStats);
    }
  }, [school]);

  if (!school) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-lg relative overflow-hidden">
         <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-2">Director's Dashboard</h1>
            <p className="text-slate-300">
               Welcome, {authState.user?.name || 'Director'}. Overseeing academic excellence for {school.name}.
            </p>
         </div>
         <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full blur-[100px] opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg text-blue-600"><Users className="w-6 h-6" /></div>
              <div>
                  <p className="text-sm text-slate-500 font-medium">Active Staff</p>
                  <p className="text-2xl font-bold text-slate-900">4 Admin, 42 Teachers</p>
              </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600"><DollarSign className="w-6 h-6" /></div>
              <div>
                  <p className="text-sm text-slate-500 font-medium">Subscription Status</p>
                  <p className="text-2xl font-bold text-slate-900">Premium (Paid)</p>
              </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-lg text-amber-600"><Award className="w-6 h-6" /></div>
              <div>
                  <p className="text-sm text-slate-500 font-medium">Excellence Nominees</p>
                  <p className="text-2xl font-bold text-slate-900">5 Candidates</p>
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-900">Admin Management</h3>
                  <button className="text-sm text-blue-600 hover:underline">Manage Accounts</button>
              </div>
              <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold">A</div>
                          <div>
                              <p className="font-medium text-slate-900">Main Admin</p>
                              <p className="text-xs text-slate-500">Last active: 2 mins ago</p>
                          </div>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-bold">Online</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold">V</div>
                          <div>
                              <p className="font-medium text-slate-900">Vice Admin</p>
                              <p className="text-xs text-slate-500">Last active: 2 days ago</p>
                          </div>
                      </div>
                      <span className="px-2 py-1 bg-slate-200 text-slate-600 text-xs rounded font-bold">Offline</span>
                  </div>
              </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-900">High Level Reports</h3>
                  <button className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 border border-slate-300 px-3 py-1 rounded">
                      <Download className="w-4 h-4" /> Export All
                  </button>
              </div>
              <div className="space-y-3">
                  <button className="w-full text-left p-4 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                      <span className="font-medium text-slate-700">Term 1 School Performance Review</span>
                      <Download className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                  </button>
                  <button className="w-full text-left p-4 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                      <span className="font-medium text-slate-700">Teacher Attendance & Quality Log</span>
                      <Download className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                  </button>
                  <button className="w-full text-left p-4 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                      <span className="font-medium text-slate-700">Student Engagement Analysis</span>
                      <Download className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                  </button>
              </div>
          </div>
      </div>
    </div>
  );
};