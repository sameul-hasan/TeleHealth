import React from 'react';
import { useAuth } from '../context/AuthContext';

const DoctorDashboard = () => {
  const { currentUser } = useAuth();
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-secondary to-[#004d44] text-on-secondary rounded-2xl p-8 relative overflow-hidden ambient-shadow">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 md:w-2/3">
          <h2 className="text-3xl font-headline font-bold mb-3">Welcome, Dr. {currentUser?.displayName?.split(' ').pop() || 'Doctor'}</h2>
          <p className="text-on-secondary-container font-body mb-6 text-lg text-white/80">You have 6 consultations and 2 pending lab reports to review today.</p>
          <div className="flex gap-4">
            <button className="bg-on-secondary text-secondary font-bold px-5 py-2.5 rounded-lg hover:bg-surface-container-lowest transition-colors flex items-center gap-2 text-sm shadow-sm">
              <span className="material-symbols-outlined text-[18px]">video_call</span>
              Start Next Call
            </button>
            <button className="bg-white/20 text-white font-bold px-5 py-2.5 rounded-lg hover:bg-white/30 transition-colors flex items-center gap-2 text-sm backdrop-blur-md">
              <span className="material-symbols-outlined text-[18px]">fact_check</span>
              Review Lab Reports
            </button>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Main Schedule Column */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Patients Today', value: '12', icon: 'groups', color: 'text-primary' },
              { label: 'Pending Reviews', value: '4', icon: 'pending_actions', color: 'text-error' },
              { label: 'Unread Messages', value: '9', icon: 'mail', color: 'text-secondary' },
              { label: 'Surgical Consults', value: '2', icon: 'medical_services', color: 'text-[#6750A4]' },
            ].map((metric, i) => (
              <div key={i} className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-4 hover:border-outline-variant transition-colors">
                <div className={`w-12 h-12 bg-surface-container rounded-full flex items-center justify-center ${metric.color}`}>
                  <span className="material-symbols-outlined">{metric.icon}</span>
                </div>
                <div>
                  <div className="text-2xl font-bold font-headline text-on-surface leading-none">{metric.value}</div>
                  <div className="text-xs font-label text-on-surface-variant mt-1">{metric.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Today's Schedule */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden">
            <div className="p-6 border-b border-surface-container flex justify-between items-center bg-surface-container-low/50">
              <h3 className="text-xl font-headline font-bold text-on-surface">Today's Schedule</h3>
              <button className="text-sm font-label text-primary hover:text-primary-container font-medium flex items-center gap-1">
                View Calendar <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
            <div className="divide-y divide-surface-container">
              {[
                { time: '09:00 AM', name: 'Sarah Jenkins', type: 'Follow-up', status: 'Completed', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop' },
                { time: '10:30 AM', name: 'Marcus Chen', type: 'Initial Consult', status: 'In Progress', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop' },
                { time: '11:45 AM', name: 'Emily Davis', type: 'Lab Review', status: 'Upcoming', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop' },
                { time: '02:00 PM', name: 'James Wilson', type: 'Prescription Renewal', status: 'Upcoming', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
              ].map((apt, i) => (
                <div key={i} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-surface-container/30 transition-colors">
                  <div className="flex items-center gap-4 min-w-[200px]">
                    <div className="text-sm font-bold font-body text-on-surface-variant w-20">{apt.time}</div>
                    <img src={apt.img} alt={apt.name} className="w-10 h-10 rounded-full object-cover border border-outline-variant/30" />
                    <div>
                      <h4 className="font-bold font-body text-sm text-on-surface">{apt.name}</h4>
                      <div className="text-xs text-on-surface-variant font-label">{apt.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      apt.status === 'Completed' ? 'bg-secondary-container/50 text-secondary' :
                      apt.status === 'In Progress' ? 'bg-primary-container/30 text-primary animate-pulse' :
                      'bg-surface-container text-on-surface-variant'
                    }`}>
                      {apt.status}
                    </span>
                    <button className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary-container/20 rounded-full transition-colors ml-auto sm:ml-0">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-8">
          {/* Action Needed */}
          <div className="bg-error-container/20 rounded-xl p-6 border border-error/20">
            <h3 className="text-lg font-headline font-bold text-error mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">warning</span>
              Critical Reviews
            </h3>
            <div className="space-y-4">
              <div className="bg-surface-container-lowest p-3 rounded-lg border border-error/30 shadow-sm cursor-pointer hover:border-error transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-sm text-on-surface">Elevated Trop I</span>
                  <span className="text-[10px] font-bold uppercase text-error bg-error-container px-2 py-0.5 rounded">Urgent</span>
                </div>
                <div className="text-xs text-on-surface-variant mb-3">Patient: Robert Foster</div>
                <button className="text-xs font-bold text-error flex items-center gap-1 w-full justify-center py-1.5 border border-error/20 rounded hover:bg-error-container transition-colors">
                  Review Results <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
          
          {/* Recent Messages */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">chat</span>
              Recent Messages
            </h3>
            <div className="space-y-4">
              {[
                { name: 'Dr. Alisa Thorne', msg: 'Can we discuss the MRI results for patient...', time: '10m', unread: true },
                { name: 'Maria Garcia', msg: 'Thank you for the prescription renewal.', time: '2h', unread: false },
                { name: 'Pharmacy Tech', msg: 'Clarification needed on dosage for Lisinopril.', time: '5h', unread: false }
              ].map((msg, i) => (
                <div key={i} className="flex gap-3 items-start group cursor-pointer">
                  <div className="w-8 h-8 rounded-full bg-surface-container-highest shrink-0 flex items-center justify-center text-primary font-bold text-xs relative">
                    {msg.name.charAt(msg.name.startsWith('Dr.') ? 4 : 0)}
                    {msg.unread && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-surface-container-lowest"></span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h4 className={`text-sm truncate pr-2 ${msg.unread ? 'font-bold text-on-surface' : 'font-medium text-on-surface-variant'}`}>{msg.name}</h4>
                      <span className="text-[10px] text-on-surface-variant shrink-0">{msg.time}</span>
                    </div>
                    <p className={`text-xs truncate ${msg.unread ? 'font-medium text-on-surface' : 'text-on-surface-variant'}`}>{msg.msg}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2 text-sm text-primary font-bold border border-primary/20 rounded-md hover:bg-primary-container/20 transition-colors">Open Inbox</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
