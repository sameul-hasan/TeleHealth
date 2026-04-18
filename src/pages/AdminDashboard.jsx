import React, {useEffect, useMemo, useState} from 'react';
import {collection, getDocs, limit, onSnapshot, query, updateDoc, where} from 'firebase/firestore';
import {db} from '../firebase';

const ASSIGNABLE_ROLES = ['doctor', 'admin'];

const toTitleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const formatCreatedAt = (value) => {
  if (!value) return 'Unknown';

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return value;

  return parsedDate.toLocaleDateString(undefined, {month: 'short', day: '2-digit', year: 'numeric'});
};

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [roleEmail, setRoleEmail] = useState('');
  const [roleValue, setRoleValue] = useState(ASSIGNABLE_ROLES[0]);
  const [isAssigningRole, setIsAssigningRole] = useState(false);
  const [feedback, setFeedback] = useState({type: '', message: ''});

  useEffect(() => {
    const usersQuery = query(collection(db, 'users'), limit(200));

    const unsubscribe = onSnapshot(
      usersQuery,
      (snapshot) => {
        const nextUsers = snapshot.docs
          .map((snapshotDoc) => ({
            id: snapshotDoc.id,
            ...snapshotDoc.data(),
          }))
          .sort((first, second) => {
            if (!first.createdAt && !second.createdAt) return 0;
            if (!first.createdAt) return 1;
            if (!second.createdAt) return -1;
            return first.createdAt < second.createdAt ? 1 : -1;
          });

        setUsers(nextUsers);
        setUsersLoading(false);
      },
      (error) => {
        console.error('Unable to load users for admin dashboard:', error);
        setUsersLoading(false);
        setFeedback({
          type: 'error',
          message: 'Could not load user directory. Check Firestore rules and refresh.',
        });
      },
    );

    return unsubscribe;
  }, []);

  const roleCounts = useMemo(() => {
    return users.reduce(
      (accumulator, user) => {
        const role = user.role || 'patient';
        if (role === 'admin') accumulator.admin += 1;
        else if (role === 'doctor') accumulator.doctor += 1;
        else accumulator.patient += 1;
        return accumulator;
      },
      {patient: 0, doctor: 0, admin: 0},
    );
  }, [users]);

  const handleAssignRole = async (event) => {
    event.preventDefault();
    setFeedback({type: '', message: ''});

    const normalizedEmail = roleEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setFeedback({type: 'error', message: 'Enter a user email before assigning role.'});
      return;
    }

    setIsAssigningRole(true);

    try {
      const roleQuery = query(collection(db, 'users'), where('email', '==', normalizedEmail), limit(1));
      const matchSnapshot = await getDocs(roleQuery);

      if (matchSnapshot.empty) {
        setFeedback({
          type: 'error',
          message:
            'No account found with this email. Ask that user to sign up first, then assign role here.',
        });
        return;
      }

      const matchedDoc = matchSnapshot.docs[0];
      await updateDoc(matchedDoc.ref, {role: roleValue});

      setFeedback({
        type: 'success',
        message: `${normalizedEmail} now has ${toTitleCase(roleValue)} access.`,
      });
      setRoleEmail('');
    } catch (error) {
      console.error('Role assignment failed:', error);
      setFeedback({
        type: 'error',
        message: 'Role assignment failed. Ensure you are logged in as admin and rules are deployed.',
      });
    } finally {
      setIsAssigningRole(false);
    }
  };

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
          { label: 'Total Active Users', value: String(users.length || 0), diff: '+Live', color: 'text-primary' },
          { label: 'Doctors', value: String(roleCounts.doctor), diff: 'Managed', color: 'text-secondary' },
          { label: 'Admins', value: String(roleCounts.admin), diff: 'Managed', color: 'text-error' },
          { label: 'Active Video Sessions', value: '42', diff: '+5%', color: 'text-secondary' },
        ].map((kpi, i) => (
          <div key={i} className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30 relative overflow-hidden group hover:border-outline-variant transition-colors">
            <div className="text-sm font-label text-on-surface-variant font-medium mb-2">{kpi.label}</div>
            <div className="text-3xl font-bold font-headline text-on-surface">{kpi.value}</div>
            <div className={`mt-3 text-xs font-bold inline-flex items-center gap-1 ${kpi.diff.startsWith('+') ? 'text-secondary' : 'text-primary'}`}>
              <span className="material-symbols-outlined text-[14px]">
                {kpi.diff.startsWith('+') ? 'trending_up' : 'monitoring'}
              </span>
              {kpi.diff}
            </div>
            <div className={`absolute -bottom-4 -right-4 w-16 h-16 ${kpi.color} opacity-5 group-hover:opacity-10 group-hover:scale-150 transition-all duration-500 rounded-full blur-xl`}></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Platform Activity */}
        <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30">
          <div className="p-6 border-b border-surface-container flex justify-between items-center">
            <h3 className="text-lg font-headline font-bold text-on-surface">User Access Directory</h3>
            <div className="text-xs font-label text-on-surface-variant">Live from Firestore</div>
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
                {usersLoading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                      Loading users...
                    </td>
                  </tr>
                )}

                {!usersLoading && users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant">
                      No users found yet.
                    </td>
                  </tr>
                )}

                {!usersLoading &&
                  users.slice(0, 8).map((user) => (
                    <tr key={user.id} className="hover:bg-surface-container/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-on-surface">{user.name || 'Unnamed User'}</div>
                        <div className="text-xs text-on-surface-variant">{user.email || 'No email'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-surface-container rounded-md text-xs font-bold text-on-surface-variant">
                          {toTitleCase(user.role || 'patient')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-secondary">
                          <span className="w-2 h-2 rounded-full bg-current"></span>
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-xs text-on-surface-variant">Joined {formatCreatedAt(user.createdAt)}</span>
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
            <h3 className="text-lg font-headline font-bold text-on-surface">Add Doctor and Admin Access</h3>
          </div>
          <div className="p-6">
            <p className="text-sm text-on-surface-variant mb-4">
              Admins can grant elevated access by email. User must already have signed up once.
            </p>

            {feedback.message && (
              <div
                className={`mb-4 rounded-lg px-4 py-3 text-sm border ${
                  feedback.type === 'success'
                    ? 'bg-secondary-container/30 border-secondary/20 text-secondary'
                    : 'bg-error-container/70 border-error/20 text-on-error-container'
                }`}
              >
                {feedback.message}
              </div>
            )}

            <form onSubmit={handleAssignRole} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">User Email</label>
                <input
                  type="email"
                  value={roleEmail}
                  onChange={(event) => setRoleEmail(event.target.value)}
                  placeholder="doctor@example.com"
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant/30 bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">Assign Role</label>
                <select
                  value={roleValue}
                  onChange={(event) => setRoleValue(event.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant/30 bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                >
                  {ASSIGNABLE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {toTitleCase(role)}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isAssigningRole}
                className="w-full py-2.5 text-sm font-bold rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors disabled:opacity-60"
              >
                {isAssigningRole ? 'Assigning Role...' : 'Apply Access Role'}
              </button>
            </form>

            <div className="mt-4 text-xs text-on-surface-variant bg-surface-container-low rounded-md p-3 border border-outline-variant/20">
              Flow: user signs up with email/password as patient first, then admin upgrades role to doctor/admin.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
