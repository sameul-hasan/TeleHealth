import React, {useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {collection, limit, onSnapshot, query} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import {db} from '../firebase';

const STATUS_STYLE = {
  pending: 'bg-surface-container text-on-surface-variant',
  confirmed: 'bg-secondary-container/50 text-secondary',
  cancelled: 'bg-error-container/70 text-error',
  completed: 'bg-primary-container/30 text-primary',
};

const getLocalDateKey = (dateValue) => {
  const year = dateValue.getFullYear();
  const month = String(dateValue.getMonth() + 1).padStart(2, '0');
  const day = String(dateValue.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toAppointmentTimestamp = (appointment) => {
  if (!appointment?.appointmentDate || !appointment?.appointmentTime) return Number.MAX_SAFE_INTEGER;
  const parsed = new Date(`${appointment.appointmentDate}T${appointment.appointmentTime}:00`);
  return Number.isNaN(parsed.getTime()) ? Number.MAX_SAFE_INTEGER : parsed.getTime();
};

const formatShortTime = (timeValue) => {
  if (!timeValue) return 'TBD';
  const parsed = new Date(`2000-01-01T${timeValue}:00`);
  if (Number.isNaN(parsed.getTime())) return timeValue;
  return parsed.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
};

const formatDateTime = (appointmentDate, appointmentTime) => {
  if (!appointmentDate || !appointmentTime) return 'Date or time pending';
  const parsedDate = new Date(`${appointmentDate}T${appointmentTime}:00`);
  if (Number.isNaN(parsedDate.getTime())) return `${appointmentDate} ${appointmentTime}`;

  return parsedDate.toLocaleString([], {
    month: 'short',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const normalizeText = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();

const matchesDoctorName = (doctorName, displayName) => {
  const normalizedDoctor = normalizeText(doctorName);
  const normalizedDisplay = normalizeText(displayName);

  if (!normalizedDisplay) return true;
  if (!normalizedDoctor) return false;

  const tokens = normalizedDisplay.split(/\s+/).filter((token) => token.length > 2);
  if (!tokens.length) return true;

  return tokens.some((token) => normalizedDoctor.includes(token));
};

const toStatusLabel = (value) => {
  const normalized = String(value || 'pending');
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const initials = (value) => {
  const words = String(value || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'PT';
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('');
};

const DoctorDashboard = () => {
  const { currentUser, userRole } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) {
      setAppointments([]);
      setAppointmentsLoading(false);
      return undefined;
    }

    setAppointmentsLoading(true);
    setAppointmentsError('');

    const appointmentsQuery = query(collection(db, 'appointments'), limit(220));

    const unsubscribe = onSnapshot(
      appointmentsQuery,
      (snapshot) => {
        const nextAppointments = snapshot.docs
          .map((snapshotDoc) => ({
            id: snapshotDoc.id,
            ...snapshotDoc.data(),
          }))
          .sort((first, second) => toAppointmentTimestamp(first) - toAppointmentTimestamp(second));

        setAppointments(nextAppointments);
        setAppointmentsLoading(false);
      },
      (error) => {
        console.error('Failed to load doctor appointments:', error);
        setAppointmentsError('Could not load live schedule right now.');
        setAppointmentsLoading(false);
      },
    );

    return unsubscribe;
  }, [currentUser?.uid]);

  const now = Date.now();
  const todayKey = getLocalDateKey(new Date());
  const nextWeek = now + 7 * 24 * 60 * 60 * 1000;

  const scopedAppointments = useMemo(() => {
    if (userRole !== 'doctor') return appointments;

    const matched = appointments.filter((appointment) =>
      matchesDoctorName(appointment.doctorName, currentUser?.displayName),
    );

    return matched.length ? matched : appointments;
  }, [appointments, userRole, currentUser?.displayName]);

  const todaySchedule = useMemo(() => {
    return scopedAppointments
      .filter((appointment) => {
        const status = String(appointment.status || 'pending');
        return appointment.appointmentDate === todayKey && status !== 'cancelled';
      })
      .slice(0, 6);
  }, [scopedAppointments, todayKey]);

  const pendingReviews = useMemo(() => {
    return scopedAppointments
      .filter((appointment) => appointment.status === 'pending')
      .sort((first, second) => toAppointmentTimestamp(first) - toAppointmentTimestamp(second))
      .slice(0, 3);
  }, [scopedAppointments]);

  const latestThreadPreview = useMemo(() => {
    return scopedAppointments
      .slice()
      .sort((first, second) => toAppointmentTimestamp(second) - toAppointmentTimestamp(first))
      .slice(0, 3);
  }, [scopedAppointments]);

  const dashboardMetrics = useMemo(() => {
    const patientsToday = new Set(todaySchedule.map((appointment) => appointment.patientId || appointment.patientEmail));

    const upcomingThisWeek = scopedAppointments.filter((appointment) => {
      const status = String(appointment.status || 'pending');
      const timestamp = toAppointmentTimestamp(appointment);
      return status !== 'cancelled' && timestamp >= now && timestamp <= nextWeek;
    }).length;

    return {
      patientsToday: patientsToday.size,
      pendingReviews: scopedAppointments.filter((appointment) => appointment.status === 'pending').length,
      upcomingThisWeek,
      completedCount: scopedAppointments.filter((appointment) => appointment.status === 'completed').length,
    };
  }, [todaySchedule, scopedAppointments, now, nextWeek]);

  const todaySummaryText = todaySchedule.length
    ? `You have ${todaySchedule.length} consultation${todaySchedule.length === 1 ? '' : 's'} scheduled today.`
    : 'No confirmed consultation yet for today.';
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-secondary to-[#004d44] text-on-secondary rounded-2xl p-8 relative overflow-hidden ambient-shadow">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 md:w-2/3">
          <h2 className="text-3xl font-headline font-bold mb-3">Welcome, Dr. {currentUser?.displayName?.split(' ').pop() || 'Doctor'}</h2>
          <p className="text-on-secondary-container font-body mb-3 text-lg text-white/80">{todaySummaryText}</p>
          <p className="text-white/70 text-sm mb-6">Pending confirmations: {dashboardMetrics.pendingReviews}</p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/messages')}
              className="bg-on-secondary text-secondary font-bold px-5 py-2.5 rounded-lg hover:bg-surface-container-lowest transition-colors flex items-center gap-2 text-sm shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">video_call</span>
              Start Next Call
            </button>
            <button
              onClick={() => navigate('/records')}
              className="bg-white/20 text-white font-bold px-5 py-2.5 rounded-lg hover:bg-white/30 transition-colors flex items-center gap-2 text-sm backdrop-blur-md"
            >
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
              { label: 'Patients Today', value: String(dashboardMetrics.patientsToday), icon: 'groups', color: 'text-primary' },
              { label: 'Pending Reviews', value: String(dashboardMetrics.pendingReviews), icon: 'pending_actions', color: 'text-error' },
              { label: 'Upcoming 7 Days', value: String(dashboardMetrics.upcomingThisWeek), icon: 'date_range', color: 'text-secondary' },
              { label: 'Completed', value: String(dashboardMetrics.completedCount), icon: 'task_alt', color: 'text-[#6750A4]' },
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
              <button
                onClick={() => navigate('/schedule')}
                className="text-sm font-label text-primary hover:text-primary-container font-medium flex items-center gap-1"
              >
                View Calendar <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {appointmentsLoading ? (
              <div className="px-6 py-8 text-sm text-on-surface-variant">Loading schedule...</div>
            ) : todaySchedule.length === 0 ? (
              <div className="px-6 py-8 text-sm text-on-surface-variant">No appointment scheduled today from live booking data.</div>
            ) : (
              <div className="divide-y divide-surface-container">
                {todaySchedule.map((appointment) => {
                  const status = String(appointment.status || 'pending');
                  return (
                    <div key={appointment.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-surface-container/30 transition-colors">
                      <div className="flex items-center gap-4 min-w-[200px]">
                        <div className="text-sm font-bold font-body text-on-surface-variant w-20">
                          {formatShortTime(appointment.appointmentTime)}
                        </div>
                        <div className="w-10 h-10 rounded-full bg-primary-container/25 border border-primary/25 text-primary text-xs font-bold flex items-center justify-center">
                          {initials(appointment.patientName)}
                        </div>
                        <div>
                          <h4 className="font-bold font-body text-sm text-on-surface">{appointment.patientName || 'Patient'}</h4>
                          <div className="text-xs text-on-surface-variant font-label">
                            {appointment.specialty || 'General'} • {appointment.consultType || 'Consult'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_STYLE[status] || STATUS_STYLE.pending}`}>
                          {toStatusLabel(status)}
                        </span>
                        <button
                          onClick={() => navigate('/messages')}
                          className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary-container/20 rounded-full transition-colors ml-auto sm:ml-0"
                        >
                          <span className="material-symbols-outlined">chat</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
            {pendingReviews.length === 0 ? (
              <p className="text-sm text-on-surface-variant">No pending review requests at the moment.</p>
            ) : (
              <div className="space-y-4">
                {pendingReviews.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="bg-surface-container-lowest p-3 rounded-lg border border-error/30 shadow-sm cursor-pointer hover:border-error transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-sm text-on-surface truncate pr-2">
                        {appointment.specialty || 'General Consultation'}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-error bg-error-container px-2 py-0.5 rounded">Pending</span>
                    </div>
                    <div className="text-xs text-on-surface-variant mb-3">
                      Patient: {appointment.patientName || 'Patient'} • {formatDateTime(appointment.appointmentDate, appointment.appointmentTime)}
                    </div>
                    <button
                      onClick={() => navigate('/appointments')}
                      className="text-xs font-bold text-error flex items-center gap-1 w-full justify-center py-1.5 border border-error/20 rounded hover:bg-error-container transition-colors"
                    >
                      Review Booking <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Recent Messages */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">chat</span>
              Recent Messages
            </h3>
            {latestThreadPreview.length === 0 ? (
              <p className="text-sm text-on-surface-variant">No message thread yet. Open inbox to start one.</p>
            ) : (
              <div className="space-y-4">
                {latestThreadPreview.map((thread) => (
                  <div key={thread.id} className="flex gap-3 items-start group cursor-pointer" onClick={() => navigate('/messages')}>
                    <div className="w-8 h-8 rounded-full bg-surface-container-highest shrink-0 flex items-center justify-center text-primary font-bold text-xs relative">
                      {initials(thread.patientName)}
                      {thread.status === 'pending' && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-surface-container-lowest"></span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h4 className={`text-sm truncate pr-2 ${thread.status === 'pending' ? 'font-bold text-on-surface' : 'font-medium text-on-surface-variant'}`}>
                          {thread.patientName || 'Patient'}
                        </h4>
                        <span className="text-[10px] text-on-surface-variant shrink-0">{formatShortTime(thread.appointmentTime)}</span>
                      </div>
                      <p className={`text-xs truncate ${thread.status === 'pending' ? 'font-medium text-on-surface' : 'text-on-surface-variant'}`}>
                        {thread.specialty || 'General'} update • {toStatusLabel(thread.status)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => navigate('/messages')}
              className="w-full mt-6 py-2 text-sm text-primary font-bold border border-primary/20 rounded-md hover:bg-primary-container/20 transition-colors"
            >
              Open Inbox
            </button>
          </div>
        </div>
      </div>

      {appointmentsError && (
        <div className="rounded-xl border border-error/30 bg-error-container/60 px-4 py-3 text-sm text-on-error-container">
          {appointmentsError}
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
