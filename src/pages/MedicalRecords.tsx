import React from 'react';

const MedicalRecords = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Medical Records</h1>
          <p className="text-on-surface-variant font-body">Your private health vault. Download and review your records seamlessly.</p>
        </div>
        <div className="hidden sm:flex gap-3">
          <button className="border border-outline-variant text-on-surface rounded-lg px-4 py-2 font-bold hover:bg-surface-container transition-colors flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined text-[18px]">upload</span>
            Upload Document
          </button>
          <button className="bg-primary text-on-primary rounded-lg px-4 py-2 font-bold shadow-sm hover:bg-primary-container transition-colors flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined text-[18px]">folder_shared</span>
            Share Records
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-1">
        
        {/* Sidebar Filters */}
        <div className="md:col-span-1 border border-outline-variant/30 bg-surface-container-lowest rounded-xl p-4 shadow-sm h-fit">
          <h3 className="font-bold text-xs uppercase tracking-wider text-on-surface-variant mb-4 pl-2">Categories</h3>
          <nav className="space-y-1 font-body text-sm font-medium">
            {[
              { label: 'All Records', count: '', icon: 'folder', active: true },
              { label: 'Lab Results', count: '12', icon: 'science', active: false },
              { label: 'Prescriptions', count: '4', icon: 'prescriptions', active: false },
              { label: 'Imaging', count: '2', icon: 'radiology', active: false },
              { label: 'Clinical Notes', count: '8', icon: 'medical_information', active: false },
            ].map((cat, i) => (
              <button key={i} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${cat.active ? 'bg-primary-container/20 text-primary' : 'text-on-surface hover:bg-surface-container'}`}>
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px]" style={cat.active ? {fontVariationSettings: "'FILL' 1"} : {}}>{cat.icon}</span>
                  {cat.label}
                </div>
                {cat.count && <span className={`text-xs ${cat.active ? 'bg-primary/10' : 'bg-surface-container-highest'} px-2 py-0.5 rounded-full`}>{cat.count}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Document Grid/List */}
        <div className="md:col-span-3 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 flex flex-col overflow-hidden h-[60vh] md:h-auto">
          
          <div className="p-4 border-b border-surface-container flex justify-between items-center bg-surface-container-low/30">
            <div className="relative w-full max-w-sm">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px]">search</span>
              <input type="text" placeholder="Search documents, dates, doctors..." className="w-full pl-9 pr-4 py-2 border border-outline-variant/30 rounded-lg text-sm bg-surface-container-lowest focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50" />
            </div>
            <div className="hidden sm:flex gap-1 ml-4 border border-outline-variant/30 rounded-lg p-1 bg-surface-container-low">
              <button className="p-1 rounded bg-surface-container-lowest text-primary shadow-sm hover:bg-surface-container-lowest transition-colors"><span className="material-symbols-outlined text-[18px]">grid_view</span></button>
              <button className="p-1 rounded text-on-surface-variant hover:text-on-surface transition-colors"><span className="material-symbols-outlined text-[18px]">view_list</span></button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Complete Blood Count', type: 'Lab Results', date: 'Oct 12, 2026', doc: 'Dr. Sarah Jenkins', size: '245 KB', ext: 'PDF' },
              { title: 'Lipid Panel', type: 'Lab Results', date: 'Oct 12, 2026', doc: 'Dr. Sarah Jenkins', size: '180 KB', ext: 'PDF' },
              { title: 'Lisinopril 10mg', type: 'Prescription', date: 'Sep 28, 2026', doc: 'Dr. Michael Chen', size: '1.2 MB', ext: 'PDF' },
              { title: 'Chest X-Ray', type: 'Imaging', date: 'Aug 15, 2026', doc: 'Dr. Elena Rostova', size: '14.5 MB', ext: 'JPG' },
              { title: 'Annual Physical Notes', type: 'Clinical Notes', date: 'Jul 02, 2026', doc: 'Dr. Michael Chen', size: '412 KB', ext: 'PDF' },
              { title: 'Vaccination Record', type: 'Clinical Notes', date: 'Jan 10, 2026', doc: 'TeleHealth Clinic', size: '120 KB', ext: 'PDF' },
            ].map((file, i) => (
              <div key={i} className="border border-outline-variant/40 rounded-xl p-4 flex flex-col hover:border-primary/40 hover:shadow-md transition-all group bg-background/50">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${file.ext === 'PDF' ? 'bg-error-container/20 text-error' : 'bg-primary-container/20 text-primary'}`}>
                     <span className="material-symbols-outlined">{file.ext === 'PDF' ? 'picture_as_pdf' : 'image'}</span>
                  </div>
                  <button className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-primary transition-all p-1">
                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                  </button>
                </div>
                
                <h4 className="font-bold text-sm text-on-surface mb-1 truncate" title={file.title}>{file.title}</h4>
                <div className="text-xs font-label text-on-surface-variant mb-4">{file.type} • {file.date}</div>
                
                <div className="mt-auto pt-3 border-t border-surface-container flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-outline">{file.ext}</span>
                    <span className="text-xs text-on-surface-variant">{file.size}</span>
                  </div>
                  <div className="flex gap-2">
                     <button className="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors">
                       <span className="material-symbols-outlined text-[16px]">visibility</span>
                     </button>
                     <button className="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors">
                       <span className="material-symbols-outlined text-[16px]">download</span>
                     </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default MedicalRecords;
