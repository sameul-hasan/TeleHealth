import React from 'react';

const Messages = () => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full max-w-6xl mx-auto flex flex-col pb-8">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Messages</h1>
          <p className="text-on-surface-variant font-body mb-2 md:mb-0">Secure communication with your care team.</p>
        </div>
        <button className="bg-primary text-on-primary rounded-lg px-4 py-2 font-bold shadow-sm hover:bg-primary-container transition-colors flex items-center gap-2 text-sm shrink-0">
          <span className="material-symbols-outlined text-[18px]">edit_square</span>
          New Message
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-sm flex-1 flex overflow-hidden lg:h-[600px]">
        
        {/* Contact List (Sidebar) */}
        <div className="w-full lg:w-1/3 border-r border-surface-container flex flex-col bg-surface-container-low/30 h-full hidden md:flex">
          <div className="p-4 border-b border-surface-container bg-surface-container-lowest sticky top-0">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px]">search</span>
              <input type="text" placeholder="Search messages..." className="w-full pl-9 pr-4 py-2 bg-surface-container border-transparent rounded-lg text-sm text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all block" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
            {[
              { name: 'Dr. Sarah Jenkins', desc: 'Cardiology', msg: 'Your recent test results look great.', time: '10:42 AM', unread: true, active: true },
              { name: 'TeleHealth Support', desc: 'System', msg: 'Your appointment is confirmed for Oct 24.', time: 'Yesterday', unread: false, active: false },
              { name: 'Dr. Michael Chen', desc: 'General Practice', msg: 'Please let me know if the new dosage works.', time: 'Mon', unread: false, active: false },
              { name: 'Dr. Elena Rostova', desc: 'Dermatologist', msg: 'The prescription has been sent.', time: 'Oct 15', unread: false, active: false },
            ].map((chat, i) => (
              <div key={i} className={`p-4 border-b border-surface-container cursor-pointer transition-colors flex gap-3 ${chat.active ? 'bg-primary/5 border-l-4 border-l-primary' : 'hover:bg-surface-container/50 border-l-4 border-l-transparent'}`}>
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border shadow-sm ${chat.active ? 'bg-primary text-on-primary border-primary-container' : 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30'}`}>
                    {chat.name.charAt(chat.name.startsWith('Dr.') ? 4 : 0)}
                  </div>
                  {chat.unread && <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full border-2 border-surface-container-lowest"></span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className={`text-sm truncate ${chat.unread ? 'font-bold text-on-surface' : 'font-medium text-on-surface'}`}>{chat.name}</h4>
                    <span className={`text-[10px] shrink-0 ${chat.unread ? 'font-bold text-primary' : 'text-on-surface-variant'}`}>{chat.time}</span>
                  </div>
                  <div className="text-xs font-label text-on-surface-variant mb-1">{chat.desc}</div>
                  <p className={`text-xs truncate ${chat.unread ? 'font-medium text-on-surface' : 'text-on-surface-variant'}`}>{chat.msg}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col h-full bg-background/20 relative">
          
          <div className="p-4 border-b border-surface-container bg-surface-container-lowest flex justify-between items-center sticky top-0 z-10 shadow-sm">
            <div className="flex items-center gap-4">
              <button className="md:hidden text-on-surface-variant"><span className="material-symbols-outlined">arrow_back</span></button>
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold">J</div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-secondary rounded-full border-2 border-surface-container-lowest"></span>
              </div>
              <div>
                <h3 className="font-bold text-on-surface font-headline leading-tight">Dr. Sarah Jenkins</h3>
                <p className="text-xs font-label text-on-surface-variant">Cardiologist • Online</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-primary hover:bg-primary-container/20 flex items-center justify-center transition-colors"><span className="material-symbols-outlined text-[20px]">videocam</span></button>
              <button className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-primary hover:bg-primary-container/20 flex items-center justify-center transition-colors"><span className="material-symbols-outlined text-[20px]">more_vert</span></button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar flex flex-col">
            <div className="text-center font-label text-xs uppercase tracking-wider text-outline mb-4 bg-surface-container py-1 px-4 rounded-full self-center">Today</div>
            
            <div className="flex items-end gap-2 max-w-[85%] self-start">
               <div className="w-8 h-8 rounded-full bg-primary mb-1 shrink-0 flex items-center justify-center text-on-primary text-xs font-bold">J</div>
               <div>
                  <div className="bg-surface-container-low border border-outline-variant/30 p-3 rounded-2xl rounded-bl-sm text-sm text-on-surface">
                     Hello! I have reviewed your recent lipid panel and the results look much better than last month. 
                  </div>
                  <div className="text-[10px] text-on-surface-variant mt-1.5 ml-1">10:40 AM</div>
               </div>
            </div>
            
            <div className="flex items-end gap-2 max-w-[85%] self-start">
               <div className="w-8 h-8 shrink-0 mb-1"></div>
               <div>
                  <div className="bg-surface-container-low border border-outline-variant/30 p-3 rounded-2xl rounded-bl-sm text-sm text-on-surface">
                     Keep up the current diet and we will discuss standardizing the Lisinopril dosage in our next video call.
                  </div>
                  <div className="text-[10px] text-on-surface-variant mt-1.5 ml-1">10:42 AM</div>
               </div>
            </div>

            <div className="flex items-end gap-2 max-w-[85%] self-end">
               <div>
                  <div className="bg-primary hover:bg-primary-container transition-colors p-3 rounded-2xl rounded-br-sm text-sm text-on-primary shadow-sm">
                     Thank you Dr. Jenkins. I'm feeling a lot better. I will schedule the follow-up for next week.
                  </div>
                  <div className="text-[10px] text-on-surface-variant mt-1.5 text-right mr-1 flex items-center justify-end gap-1">
                    10:45 AM <span className="material-symbols-outlined text-[10px] text-primary">done_all</span>
                  </div>
               </div>
            </div>

          </div>

          <div className="p-4 bg-surface-container-lowest border-t border-surface-container">
            <div className="flex items-end gap-2 bg-surface-container-low rounded-xl pr-2 border border-outline-variant/30 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all overflow-hidden p-1 shadow-inner">
              <button className="p-2 text-on-surface-variant hover:text-primary transition-colors h-10 w-10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">attach_file</span>
              </button>
              <textarea 
                placeholder="Type a message privately..." 
                className="flex-1 bg-transparent border-transparent resize-none focus:ring-0 max-h-32 text-sm py-3 px-1 text-on-surface custom-scrollbar" 
                rows={1}
              />
              <button className="p-2 mb-1 mr-1 bg-primary text-on-primary rounded-lg shadow-sm hover:bg-primary-container transition-colors h-10 w-10 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </div>
            <div className="text-center mt-2 font-label text-[10px] text-on-surface-variant w-full flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[12px]">lock</span> Encrypted and HIPAA Compliant
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Messages;
