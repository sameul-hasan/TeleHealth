import React from 'react';

const Appointments = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Appointments</h1>
          <p className="text-on-surface-variant font-body">Manage your upcoming and past consultations.</p>
        </div>
        <button className="bg-primary text-on-primary rounded-lg px-5 py-2.5 font-bold shadow-sm hover:bg-primary-container transition-colors flex items-center gap-2 text-sm">
          <span className="material-symbols-outlined text-[18px]">add</span>
          Book New
        </button>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 flex-1 flex flex-col overflow-hidden">
        
        {/* Tabs & Filters */}
        <div className="border-b border-surface-container px-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex gap-6 overflow-x-auto no-scrollbar font-body font-medium text-sm">
            <button className="py-4 border-b-2 border-primary text-primary whitespace-nowrap">Upcoming (3)</button>
            <button className="py-4 border-b-2 border-transparent text-on-surface-variant hover:text-on-surface whitespace-nowrap transition-colors">Past Appointments</button>
            <button className="py-4 border-b-2 border-transparent text-on-surface-variant hover:text-on-surface whitespace-nowrap transition-colors">Cancellations</button>
          </div>
          <div className="relative py-3">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px]">filter_list</span>
            <select className="pl-9 pr-8 py-1.5 bg-surface-container-low border border-outline-variant/30 rounded-md text-sm font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none bg-transparent">
              <option>All Specialities</option>
              <option>Cardiology</option>
              <option>General Practice</option>
            </select>
          </div>
        </div>

        {/* Appointment List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-background/30">
          {[
            { doc: 'Dr. Sarah Jenkins', spec: 'Cardiologist', date: 'Oct 24, 2026', time: '10:00 AM - 10:30 AM', status: 'Confirmed', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop', type: 'Video Consult' },
            { doc: 'Dr. Michael Chen', spec: 'General Practice', date: 'Nov 02, 2026', time: '02:30 PM - 03:00 PM', status: 'Pending Review', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=100&h=100&fit=crop', type: 'In-person' },
            { doc: 'Dr. Elena Rostova', spec: 'Dermatologist', date: 'Nov 15, 2026', time: '11:15 AM - 11:45 AM', status: 'Confirmed', img: 'https://images.unsplash.com/photo-1594824432258-2ebbc268d37c?w=100&h=100&fit=crop', type: 'Video Consult' },
          ].map((apt, i) => (
            <div key={i} className="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-shadow">
              
              <div className="flex items-center gap-5 w-full md:w-auto">
                <div className="hidden sm:flex flex-col items-center justify-center bg-surface-container w-16 h-16 rounded-xl border border-outline-variant/20 shrink-0">
                  <span className="font-bold text-lg text-primary">{apt.date.split(' ')[1].replace(',','')}</span>
                  <span className="text-[10px] font-bold uppercase text-on-surface-variant tracking-wider">{apt.date.split(' ')[0]}</span>
                </div>
                
                <img src={apt.img} alt={apt.doc} className="w-16 h-16 rounded-full object-cover shrink-0 block border border-outline-variant/30" />
                
                <div className="flex-1">
                  <h4 className="font-headline font-bold text-lg text-on-surface mb-0.5">{apt.doc}</h4>
                  <div className="text-sm text-on-surface-variant font-label mb-2">{apt.spec}</div>
                  
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-medium font-body text-on-surface-variant">
                    <div className="flex items-center gap-1.5 bg-surface-container/80 px-2.5 py-1 rounded-md">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      {apt.time}
                    </div>
                    <div className="flex items-center gap-1.5 bg-surface-container/80 px-2.5 py-1 rounded-md">
                      <span className="material-symbols-outlined text-[16px]">
                        {apt.type === 'Video Consult' ? 'videocam' : 'location_on'}
                      </span>
                      {apt.type}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-0 border-surface-container">
                <span className={`px-3 py-1 rounded-full text-xs font-bold w-fit ${
                  apt.status === 'Confirmed' ? 'bg-secondary-container/50 text-secondary border border-secondary/20' : 'bg-surface-container text-on-surface-variant border border-outline-variant/20'
                }`}>
                  {apt.status}
                </span>
                
                <div className="flex gap-2 w-full sm:w-auto">
                  <button className="flex-1 md:flex-none border border-outline-variant/50 rounded-lg px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container transition-colors">Reschedule</button>
                  <button className="flex-1 md:flex-none bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-bold hover:bg-primary-container shadow-sm transition-colors flex justify-center items-center gap-1.5">
                    {apt.type === 'Video Consult' ? <><span className="material-symbols-outlined text-[16px]">video_call</span> Join Call</> : 'Details'}
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Appointments;
