import React from 'react';

const AdminDashboard = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-surface-tint to-primary text-on-primary rounded-2xl p-6 md:p-10 relative overflow-hidden ambient-shadow flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="absolute top-0 right-1/4 -mt-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10">
          <h2 className="text-3xl font-headline font-bold mb-2">System Overview</h2>
          <p className="text-on-primary-container font-body text-lg text-white/80">TeleHealth Platform Operations & Health</p>
        </div>
        <div className="relative z-10 bg-white/10 backdrop-blur border border-white/20 p-4 rounded-xl flex items-center gap-4 text-white">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">cloud_done</span>
          </div>
          <div>
            <div className="font-bold text-sm uppercase tracking-wider opacity-80">System Status</div>
            <div className="text-xl font-bold font-headline">All Systems Operational</div>
          </div>
        </div>
      </div>
      
      {/* High-level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'Total Active Users', value: '14,208', diff: '+12%', color: 'text-primary' },
          { label: 'Active Video Sessions', value: '42', diff: '+5%', color: 'text-secondary' },
          { label: 'System Errors (24h)', value: '0', diff: '-100%', color: 'text-error' },
          { label: 'Platform Revenue', value: '$84.2K', diff: '+8%', color: 'text-[#6750A4]' },
        ].map((kpi, i) => (
          <div key={i} className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30 relative overflow-hidden group hover:border-outline-variant transition-colors">
            <div className="text-sm font-label text-on-surface-variant font-medium mb-2">{kpi.label}</div>
            <div className="text-3xl font-bold font-headline text-on-surface">{kpi.value}</div>
            <div className={`mt-3 text-xs font-bold inline-flex items-center gap-1 ${kpi.diff.startsWith('+') ? 'text-secondary' : 'text-error'}`}>
              <span className="material-symbols-outlined text-[14px]">
                {kpi.diff.startsWith('+') ? 'trending_up' : 'trending_down'}
              </span>
              {kpi.diff} vs last month
            </div>
            <div className={`absolute -bottom-4 -right-4 w-16 h-16 ${kpi.color} opacity-5 group-hover:opacity-10 group-hover:scale-150 transition-all duration-500 rounded-full blur-xl`}></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Platform Activity */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30">
          <div className="p-6 border-b border-surface-container flex justify-between items-center">
            <h3 className="text-lg font-headline font-bold text-on-surface">Recent Sign-ups</h3>
            <button className="text-sm font-label text-primary font-medium hover:underline">View All</button>
          </div>
          <div className="p-0">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/50 text-xs text-on-surface-variant font-label uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container font-body text-sm">
                {[
                  { name: 'Olivia Parker', email: 'olivia.p@example.com', role: 'Doctor', status: 'Pending Review' },
                  { name: 'Dr. Alan Smith', email: 'alan.s@clinic.org', role: 'Doctor', status: 'Active' },
                  { name: 'John Doe', email: 'john.d@example.com', role: 'Patient', status: 'Active' },
                  { name: 'Jane Watson', email: 'jane.w@example.com', role: 'Patient', status: 'Active' },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-surface-container/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-on-surface">{row.name}</div>
                      <div className="text-xs text-on-surface-variant">{row.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-surface-container rounded-md text-xs font-bold text-on-surface-variant">
                        {row.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1.5 text-xs font-bold ${
                        row.status === 'Active' ? 'text-secondary' : 'text-error hover:text-error'
                      }`}>
                        <span className="w-2 h-2 rounded-full bg-current"></span>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-on-surface-variant hover:text-primary transition-colors p-1">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security & Audit Log */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30">
           <div className="p-6 border-b border-surface-container flex justify-between items-center">
            <h3 className="text-lg font-headline font-bold text-on-surface">Security & Audit Logs</h3>
          </div>
          <div className="p-6">
            <div className="relative border-l border-surface-container-highest ml-3 space-y-6">
              {[
                { time: '10 mins ago', event: 'System Backup Completed', desc: 'Daily automated backup stored to secure bucket successfully.', icon: 'cloud_sync', color: 'text-primary' },
                { time: '1 hour ago', event: 'HIPAA Compliance Scan Passed', desc: 'No vulnerabilities found. Certificates up to date.', icon: 'verified_user', color: 'text-secondary' },
                { time: '3 hours ago', event: 'Admin Login', desc: 'Admin "superadmin@tele.health" authenticated via MFA.', icon: 'admin_panel_settings', color: 'text-on-surface-variant' },
                { time: '1 day ago', event: 'Server Auto-scaling Triggered', desc: 'Scaled from 4 to 6 instances to handle weekend load.', icon: 'memory', color: 'text-[#6750A4]' },
              ].map((log, i) => (
                <div key={i} className="pl-6 relative">
                  <div className={`absolute -left-3.5 top-0 w-7 h-7 bg-surface-container-lowest border-2 border-surface-container-highest rounded-full flex items-center justify-center ${log.color} bg-white`}>
                    <span className="material-symbols-outlined text-[14px]">{log.icon}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                    <h4 className="font-bold text-sm text-on-surface">{log.event}</h4>
                    <span className="text-xs font-label text-on-surface-variant">{log.time}</span>
                  </div>
                  <p className="text-xs font-body text-on-surface-variant">{log.desc}</p>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2.5 text-sm text-on-surface font-bold border border-outline-variant/30 rounded-md hover:bg-surface-container transition-colors">Download Full Audit Log</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
