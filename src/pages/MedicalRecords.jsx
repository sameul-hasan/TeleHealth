import React, {useMemo, useState} from 'react';

const RECORDS = [
  {
    id: 'r1',
    title: 'Complete Blood Count',
    type: 'Lab Results',
    date: 'Oct 12, 2026',
    doctor: 'Dr. Farzana Rahman',
    size: '245 KB',
    ext: 'PDF',
  },
  {
    id: 'r2',
    title: 'Fasting Blood Sugar',
    type: 'Lab Results',
    date: 'Sep 28, 2026',
    doctor: 'Ibn Sina Diagnostics, Dhaka',
    size: '210 KB',
    ext: 'PDF',
  },
  {
    id: 'r3',
    title: 'Metformin 500mg Prescription',
    type: 'Prescriptions',
    date: 'Sep 17, 2026',
    doctor: 'Dr. Imran Kabir',
    size: '160 KB',
    ext: 'PDF',
  },
  {
    id: 'r4',
    title: 'Chest X-Ray Follow-up',
    type: 'Imaging',
    date: 'Aug 15, 2026',
    doctor: 'United Hospital Radiology',
    size: '14.5 MB',
    ext: 'JPG',
  },
  {
    id: 'r5',
    title: 'Telehealth Follow-up Notes',
    type: 'Clinical Notes',
    date: 'Jul 02, 2026',
    doctor: 'Dr. Nusrat Jahan',
    size: '412 KB',
    ext: 'PDF',
  },
  {
    id: 'r6',
    title: 'Vaccination Certificate',
    type: 'Clinical Notes',
    date: 'Jan 10, 2026',
    doctor: 'TeleHealth Bangladesh',
    size: '120 KB',
    ext: 'PDF',
  },
];

const CATEGORY_META = [
  {label: 'All Records', icon: 'folder'},
  {label: 'Lab Results', icon: 'science'},
  {label: 'Prescriptions', icon: 'prescriptions'},
  {label: 'Imaging', icon: 'radiology'},
  {label: 'Clinical Notes', icon: 'medical_information'},
];

const MedicalRecords = () => {
  const [activeCategory, setActiveCategory] = useState('All Records');
  const [searchQuery, setSearchQuery] = useState('');

  const countsByCategory = useMemo(() => {
    const counts = {
      'All Records': RECORDS.length,
      'Lab Results': 0,
      Prescriptions: 0,
      Imaging: 0,
      'Clinical Notes': 0,
    };

    RECORDS.forEach((record) => {
      counts[record.type] += 1;
    });

    return counts;
  }, []);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return RECORDS.filter((record) => {
      if (activeCategory !== 'All Records' && record.type !== activeCategory) return false;

      if (!query) return true;

      return [record.title, record.type, record.date, record.doctor].some((field) =>
        String(field).toLowerCase().includes(query),
      );
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex flex-wrap justify-between items-end mb-8 gap-3">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Medical Records</h1>
          <p className="text-on-surface-variant font-body">
            Search and filter your private health documents across Bangladesh providers.
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button className="border border-outline-variant text-on-surface rounded-lg px-4 py-2 font-bold hover:bg-surface-container transition-colors flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined text-[18px]">upload</span>
            Upload
          </button>
          <button className="bg-primary text-on-primary rounded-lg px-4 py-2 font-bold shadow-sm hover:bg-primary-container transition-colors flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined text-[18px]">folder_shared</span>
            Share
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-1">
        <div className="md:col-span-1 border border-outline-variant/30 bg-surface-container-lowest rounded-xl p-4 shadow-sm h-fit">
          <h3 className="font-bold text-xs uppercase tracking-wider text-on-surface-variant mb-4 pl-2">Categories</h3>
          <nav className="space-y-1 font-body text-sm font-medium">
            {CATEGORY_META.map((category) => {
              const isActive = category.label === activeCategory;
              const count = countsByCategory[category.label] || 0;
              return (
                <button
                  key={category.label}
                  onClick={() => setActiveCategory(category.label)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                    isActive ? 'bg-primary-container/20 text-primary' : 'text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px]" style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}>
                      {category.icon}
                    </span>
                    {category.label}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-primary/10' : 'bg-surface-container-highest'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="md:col-span-3 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 flex flex-col overflow-hidden h-[62vh] md:h-auto">
          <div className="p-4 border-b border-surface-container flex justify-between items-center bg-surface-container-low/30 gap-3">
            <div className="relative w-full max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px]">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search documents, doctors, date..."
                className="w-full pl-9 pr-4 py-2 border border-outline-variant/30 rounded-lg text-sm bg-surface-container-lowest focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <div className="hidden sm:block text-xs font-label uppercase tracking-wider text-on-surface-variant whitespace-nowrap">
              {filteredRecords.length} Result{filteredRecords.length === 1 ? '' : 's'}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRecords.map((record) => (
              <div
                key={record.id}
                className="border border-outline-variant/40 rounded-xl p-4 flex flex-col hover:border-primary/40 hover:shadow-md transition-all group bg-background/50"
              >
                <div className="flex justify-between items-start mb-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      record.ext === 'PDF' ? 'bg-error-container/20 text-error' : 'bg-primary-container/20 text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined">{record.ext === 'PDF' ? 'picture_as_pdf' : 'image'}</span>
                  </div>
                  <button className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-primary transition-all p-1">
                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                  </button>
                </div>

                <h4 className="font-bold text-sm text-on-surface mb-1 line-clamp-2" title={record.title}>
                  {record.title}
                </h4>
                <div className="text-xs font-label text-on-surface-variant mb-1">{record.type}</div>
                <div className="text-xs font-label text-on-surface-variant mb-4">{record.date}</div>

                <div className="text-xs text-on-surface-variant mb-4">Provider: {record.doctor}</div>

                <div className="mt-auto pt-3 border-t border-surface-container flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-outline">{record.ext}</span>
                    <span className="text-xs text-on-surface-variant">{record.size}</span>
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

            {filteredRecords.length === 0 && (
              <div className="sm:col-span-2 lg:col-span-3 text-center py-12 text-on-surface-variant">
                No record matched this filter. Try a different search or category.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalRecords;
