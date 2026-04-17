import React from 'react';

const Schedule = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Schedule</h1>
          <p className="text-on-surface-variant font-body">Your availability and daily timeline view.</p>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-sm flex-1 flex flex-col min-h-[600px] overflow-hidden">
        {/* Calendar Header */}
        <div className="border-b border-surface-container py-4 px-6 flex justify-between items-center bg-surface-container-low/50">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold font-headline text-on-surface">October 2026</h2>
            <div className="flex items-center gap-1 bg-surface-container-highest rounded-lg p-1">
              <button className="w-8 h-8 flex flex-col items-center justify-center rounded text-on-surface-variant hover:bg-background transition-colors"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button>
              <span className="text-xs font-bold px-2 text-on-surface">Today</span>
              <button className="w-8 h-8 flex flex-col items-center justify-center rounded text-on-surface-variant hover:bg-background transition-colors"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
            </div>
          </div>
          <div className="flex border border-outline-variant/30 rounded-lg p-1 bg-surface-container">
            <button className="px-3 py-1 text-sm font-bold bg-surface-container-lowest text-primary rounded shadow-sm">Day</button>
            <button className="px-3 py-1 text-sm font-bold text-on-surface-variant hover:text-on-surface">Week</button>
            <button className="px-3 py-1 text-sm font-bold text-on-surface-variant hover:text-on-surface hidden sm:block">Month</button>
          </div>
        </div>

        {/* Timeline View */}
        <div className="flex-1 overflow-y-auto relative p-6 custom-scrollbar bg-background/30">
          
          <div className="relative" style={{ height: '800px'}}>
            {/* Background Lines */}
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="absolute w-full border-t border-surface-container/80 flex items-start" style={{ top: `${i * 100}px` }}>
                <span className="text-xs font-label text-on-surface-variant -mt-2 bg-background/30 pr-4">
                  {i + 8 === 12 ? '12 PM' : i + 8 > 12 ? `${i + 8 - 12} PM` : `${i + 8} AM`}
                </span>
              </div>
            ))}

            {/* Current Time Indicator */}
            <div className="absolute w-full border-t border-error z-10 flex items-center pr-2" style={{ top: '350px', left: '45px', width: 'calc(100% - 45px)' }}>
               <div className="w-2 h-2 bg-error rounded-full -ml-1"></div>
            </div>

            {/* Events */}
            <div className="absolute left-[60px] right-0 h-full">
              <div className="absolute left-0 w-11/12 sm:w-3/4 max-w-sm bg-primary-container/40 border-l-4 border-primary rounded-r-lg p-3 shadow-sm hover:brightness-95 transition-all cursor-pointer" style={{ top: '100px', height: '90px' }}>
                <div className="font-bold text-sm text-primary">Dr. Sarah Jenkins - Cardiology</div>
                <div className="text-xs text-primary/80 font-medium">09:00 AM - 09:50 AM • Video Call</div>
              </div>
              
              <div className="absolute left-0 w-11/12 sm:w-3/4 max-w-sm bg-secondary-container/40 border-l-4 border-secondary rounded-r-lg p-3 shadow-sm hover:brightness-95 transition-all cursor-pointer" style={{ top: '450px', height: '45px' }}>
                <div className="font-bold text-sm text-secondary">Therapy Session</div>
                <div className="text-xs text-secondary/80 font-medium">12:30 PM - 01:00 PM • Clinic Room B</div>
              </div>
              
              <div className="absolute left-[30px] w-11/12 sm:w-3/4 max-w-sm bg-surface-container-highest border-l-4 border-outline rounded-r-lg p-3 shadow-sm hover:brightness-95 transition-all cursor-pointer" style={{ top: '600px', height: '60px' }}>
                <div className="font-bold text-sm text-on-surface">Lab Blood Draw</div>
                <div className="text-xs text-on-surface-variant font-medium">02:00 PM - 02:30 PM • 1st Floor Lab</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Schedule;
