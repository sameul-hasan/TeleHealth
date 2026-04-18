import React, { useState } from 'react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-5xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Settings</h1>
        <p className="text-on-surface-variant font-body">Manage your account, preferences, and security.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 flex-1">
        
        {/* Settings Navigation */}
        <div className="w-full lg:w-64 shrink-0">
          <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-2 lg:pb-0 font-body uppercase text-[11px] font-bold tracking-wider">
            {[
              { id: 'profile', label: 'Personal Profile', icon: 'person' },
              { id: 'notifications', label: 'Notifications', icon: 'notifications' },
              { id: 'security', label: 'Privacy & Security', icon: 'shield' },
              { id: 'billing', label: 'Billing & Insurance', icon: 'credit_card' },
              { id: 'devices', label: 'Connected Devices', icon: 'devices' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" style={activeTab === tab.id ? {fontVariationSettings: "'FILL' 1"} : {}}>
                  {tab.icon}
                </span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content Area */}
        <div className="flex-1 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 p-6 md:p-8 h-fit">
          {activeTab === 'profile' && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex justify-between items-center pb-4 border-b border-surface-container">
                <h2 className="text-xl font-headline font-bold text-on-surface">Personal Profile</h2>
                <button className="bg-primary hover:bg-primary-container text-on-primary px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors">
                  Save Changes
                </button>
              </div>

              {/* Avatar Section */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-surface-container-highest border border-outline-variant/30 flex items-center justify-center overflow-hidden">
                    <span className="material-symbols-outlined text-[40px] text-on-surface-variant">person</span>
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-surface-container-low border border-outline-variant rounded-full flex items-center justify-center text-on-surface hover:text-primary transition-colors shadow-sm">
                    <span className="material-symbols-outlined text-[16px]">add_a_photo</span>
                  </button>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface mb-1">Profile Photo</h3>
                  <p className="text-xs text-on-surface-variant font-body mb-3">JPG, GIF or PNG. 1MB max.</p>
                  <div className="flex gap-2">
                    <button className="text-xs font-bold text-secondary bg-secondary-container/50 px-3 py-1.5 rounded hover:bg-secondary-container border border-secondary/20 transition-colors">Upload</button>
                    <button className="text-xs font-bold text-error bg-error-container/50 px-3 py-1.5 rounded hover:bg-error-container border border-error/20 transition-colors">Remove</button>
                  </div>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold font-label uppercase text-on-surface-variant tracking-wider">First Name</label>
                  <input type="text" defaultValue="John" className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface font-body" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold font-label uppercase text-on-surface-variant tracking-wider">Last Name</label>
                  <input type="text" defaultValue="Doe" className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface font-body" />
                </div>
                <div className="space-y-1.5 sm:col-span-2 relative">
                  <label className="text-xs font-bold font-label uppercase text-on-surface-variant tracking-wider mb-2 flex">Email Address</label>
                  <span className="material-symbols-outlined absolute left-3 top-9 text-outline-variant text-[18px]">mail</span>
                  <input type="email" defaultValue="john.doe@example.com" disabled className="w-full pl-10 pr-4 py-2.5 bg-surface-container opacity-60 border border-outline-variant/20 rounded-lg text-sm text-on-surface font-body cursor-not-allowed" />
                  <p className="text-[10px] text-on-surface-variant mt-1 italic">Email changes require account verification and are restricted in this view.</p>
                </div>
                <div className="space-y-1.5 relative">
                  <label className="text-xs font-bold font-label uppercase text-on-surface-variant tracking-wider">Phone Number</label>
                  <span className="material-symbols-outlined absolute left-3 top-9 text-outline-variant text-[18px]">call</span>
                  <input type="tel" placeholder="+1 (555) 000-0000" className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface font-body" />
                </div>
                <div className="space-y-1.5 relative">
                  <label className="text-xs font-bold font-label uppercase text-on-surface-variant tracking-wider">Date of Birth</label>
                  <span className="material-symbols-outlined absolute left-3 top-9 text-outline-variant text-[18px]">calendar_month</span>
                  <input type="date" className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface font-body" />
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'profile' && (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 animate-in fade-in">
              <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mb-4 text-primary">
                <span className="material-symbols-outlined text-[32px]">construction</span>
              </div>
              <h3 className="font-headline font-bold text-xl text-on-surface mb-2">Under Construction</h3>
              <p className="text-sm font-body text-on-surface-variant max-w-sm">The '{activeTab}' settings page is currently being developed. Please check back later.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
