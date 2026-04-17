import React from 'react';
import { useAuth } from '../context/AuthContext';

const PatientDashboard = () => {
  const { currentUser } = useAuth();
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-2xl p-8 relative overflow-hidden ambient-shadow">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-on-primary opacity-10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 md:w-2/3">
          <h2 className="text-3xl font-headline font-bold mb-3">Hello, {currentUser?.displayName?.split(' ')[0] || 'Patient'}</h2>
          <p className="text-on-primary-container font-body mb-6 text-lg">Hope you're feeling well today. You have an upcoming appointment in 3 days.</p>
          <button className="bg-on-primary text-primary font-bold px-5 py-2.5 rounded-lg hover:bg-surface-container-lowest transition-colors flex items-center gap-2 text-sm shadow-sm">
            <span className="material-symbols-outlined text-[18px]">calendar_add_on</span>
            Book Consultation
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Heart Rate', value: '72 bpm', icon: 'favorite', color: 'text-error', bg: 'bg-error-container/50' },
              { label: 'Blood Pressure', value: '118/75', icon: 'bloodtype', color: 'text-primary', bg: 'bg-primary-container/30' },
              { label: 'Weight', value: '68 kg', icon: 'scale', color: 'text-secondary', bg: 'bg-secondary-container/50' },
              { label: 'Sleep', value: '7h 20m', icon: 'bedtime', color: 'text-[#6750A4]', bg: 'bg-[#EADDFF]/50' },
            ].map((metric, i) => (
              <div key={i} className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col items-center sm:items-start text-center sm:text-left hover:border-outline-variant transition-colors">
                <div className={`w-10 h-10 ${metric.bg} ${metric.color} rounded-lg flex items-center justify-center mb-3`}>
                  <span className="material-symbols-outlined text-[20px]">{metric.icon}</span>
                </div>
                <div className="text-xl font-bold font-headline text-on-surface mb-1">{metric.value}</div>
                <div className="text-xs font-label text-on-surface-variant">{metric.label}</div>
              </div>
            ))}
          </div>

          {/* Upcoming Appointments */}
          <div>
            <div className="flex justify-between items-end mb-4">
              <h3 className="text-xl font-headline font-bold text-on-surface">Upcoming Appointments</h3>
              <button className="text-sm font-label text-primary hover:text-primary-container">View all</button>
            </div>
            
            <div className="space-y-4">
              {[
                { doc: 'Dr. Sarah Jenkins', spec: 'Cardiologist', date: 'Oct 24 • 10:00 AM', status: 'Confirmed', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop' },
                { doc: 'Dr. Michael Chen', spec: 'General Practice', date: 'Nov 02 • 02:30 PM', status: 'Pending', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=100&h=100&fit=crop' },
              ].map((apt, i) => (
                <div key={i} className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={apt.img} alt={apt.doc} className="w-14 h-14 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-headline font-bold text-base text-on-surface">{apt.doc}</h4>
                      <div className="text-sm text-on-surface-variant font-label mb-1">{apt.spec}</div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                        <span className="material-symbols-outlined text-[14px]">event</span>
                        {apt.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button className="flex-1 sm:flex-none border border-outline-variant rounded-lg px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-container">Reschedule</button>
                    <button className="flex-1 sm:flex-none bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary-container shadow-sm">Join Call</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-8">
          
          {/* Current Medications */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">pill</span>
              Current Medications
            </h3>
            
            <div className="space-y-4">
              {[
                { name: 'Lisinopril', dose: '10mg', time: '1 pill daily (Morning)' },
                { name: 'Atorvastatin', dose: '20mg', time: '1 pill daily (Evening)' }
              ].map((med, i) => (
                <div key={i} className="flex gap-4 items-start pb-4 border-b border-surface-container last:border-0 last:pb-0">
                  <div className="w-10 h-10 bg-surface-container rounded-lg flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined">medication</span>
                  </div>
                  <div>
                    <h4 className="font-bold font-body text-sm text-on-surface">{med.name} <span className="font-normal text-on-surface-variant">{med.dose}</span></h4>
                    <p className="text-xs text-on-surface-variant font-label mt-1">{med.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 text-sm text-primary font-medium hover:bg-primary/5 rounded-md transition-colors">Request Refill</button>
          </div>

          {/* Recent Test Results */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">biotech</span>
              Recent Results
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-surface-container-low rounded-lg border border-transparent hover:border-outline-variant/50 transition-colors cursor-pointer group">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm text-on-surface">Comprehensive Metabolic</span>
                  <span className="text-xs font-label text-on-surface-variant">Oct 12</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-secondary font-medium flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">check_circle</span> Normal</span>
                  <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">View PDF</span>
                </div>
              </div>
              
              <div className="p-3 bg-surface-container-low rounded-lg border border-transparent hover:border-outline-variant/50 transition-colors cursor-pointer group">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm text-on-surface">Lipid Panel</span>
                  <span className="text-xs font-label text-on-surface-variant">Oct 12</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-error font-medium flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">error</span> Needs Review</span>
                  <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">View PDF</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
