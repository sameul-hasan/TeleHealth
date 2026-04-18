import React, {useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {collection, limit, onSnapshot, query, where} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import {db} from '../firebase';

const STATUS_STYLE = {
  pending: 'bg-surface-container text-on-surface-variant border border-outline-variant/20',
  confirmed: 'bg-secondary-container/50 text-secondary border border-secondary/20',
  cancelled: 'bg-error-container/70 text-error border border-error/20',
  completed: 'bg-primary-container/30 text-primary border border-primary/20',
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

const getInitials = (value) => {
  const words = String(value || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'DR';
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('');
};

const toStatusLabel = (value) => {
  const normalized = String(value || 'pending');
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const PatientDashboard = () => {
  const { currentUser } = useAuth();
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

    const appointmentsQuery = query(
      collection(db, 'appointments'),
      where('patientId', '==', currentUser.uid),
      limit(160),
    );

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
        console.error('Failed to load appointments for dashboard:', error);
        setAppointmentsError('Could not load your appointments right now.');
        setAppointmentsLoading(false);
      },
    );

    return unsubscribe;
  }, [currentUser?.uid]);

  const now = Date.now();
  const todayKey = getLocalDateKey(new Date());

  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => {
        const status = String(appointment.status || 'pending');
        return status !== 'cancelled' && toAppointmentTimestamp(appointment) >= now;
      })
      .slice(0, 4);
  }, [appointments, now]);

  const bookingActivity = useMemo(() => {
    return appointments
      .slice()
      .sort((first, second) => toAppointmentTimestamp(second) - toAppointmentTimestamp(first))
      .slice(0, 4);
  }, [appointments]);

  const dashboardMetrics = useMemo(() => {
    const totalUpcoming = appointments.filter((appointment) => {
      const status = String(appointment.status || 'pending');
      return status !== 'cancelled' && toAppointmentTimestamp(appointment) >= now;
    }).length;

    const pendingCount = appointments.filter((appointment) => appointment.status === 'pending').length;
    const confirmedCount = appointments.filter((appointment) => appointment.status === 'confirmed').length;
    const todayCount = appointments.filter((appointment) => appointment.appointmentDate === todayKey).length;

    return {
      totalUpcoming,
      pendingCount,
      confirmedCount,
      todayCount,
    };
  }, [appointments, now, todayKey]);

  const nextAppointment = upcomingAppointments[0];

  const welcomeCopy = nextAppointment
    ? `Next appointment: ${formatDateTime(nextAppointment.appointmentDate, nextAppointment.appointmentTime)} with ${nextAppointment.doctorName || 'your doctor'}.`
    : 'No upcoming appointment yet. Book your next consultation to stay on track.';
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-2xl p-8 relative overflow-hidden ambient-shadow">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-on-primary opacity-10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 md:w-2/3">
          <h2 className="text-3xl font-headline font-bold mb-3">Hello, {currentUser?.displayName?.split(' ')[0] || 'Patient'}</h2>
          <p className="text-on-primary-container font-body mb-3 text-lg">{welcomeCopy}</p>
          <p className="text-white/80 font-body mb-6 text-sm">
            You currently have {dashboardMetrics.totalUpcoming} upcoming appointment{dashboardMetrics.totalUpcoming === 1 ? '' : 's'}.
          </p>
          <button
            onClick={() => navigate('/appointments?book=1')}
            className="bg-on-primary text-primary font-bold px-5 py-2.5 rounded-lg hover:bg-surface-container-lowest transition-colors flex items-center gap-2 text-sm shadow-sm"
          >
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
              {
                label: 'Upcoming',
                value: String(dashboardMetrics.totalUpcoming),
                icon: 'calendar_month',
                color: 'text-primary',
                bg: 'bg-primary-container/30',
              },
              {
                label: 'Pending',
                value: String(dashboardMetrics.pendingCount),
                icon: 'pending_actions',
                color: 'text-error',
                bg: 'bg-error-container/50',
              },
              {
                label: 'Confirmed',
                value: String(dashboardMetrics.confirmedCount),
                icon: 'check_circle',
                color: 'text-secondary',
                bg: 'bg-secondary-container/50',
              },
              {
                label: 'Today',
                value: String(dashboardMetrics.todayCount),
                icon: 'today',
                color: 'text-[#6750A4]',
                bg: 'bg-[#EADDFF]/50',
              },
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
              <button
                onClick={() => navigate('/appointments')}
                className="text-sm font-label text-primary hover:text-primary-container"
              >
                View all
              </button>
            </div>

            {appointmentsLoading ? (
              <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest px-4 py-8 text-center text-sm text-on-surface-variant">
                Loading your latest appointments...
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-6 text-center">
                <p className="font-bold text-on-surface mb-2">No upcoming appointments yet.</p>
                <p className="text-sm text-on-surface-variant mb-4">Book from the Appointments page and it will appear here instantly.</p>
                <button
                  onClick={() => navigate('/appointments?book=1')}
                  className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-bold hover:bg-primary-container transition-colors"
                >
                  Book Now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => {
                  const status = String(appointment.status || 'pending');
                  return (
                    <div
                      key={appointment.id}
                      className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-primary-container/20 border border-primary/20 text-primary flex items-center justify-center font-bold">
                          {getInitials(appointment.doctorName)}
                        </div>
                        <div>
                          <h4 className="font-headline font-bold text-base text-on-surface">
                            {appointment.doctorName || 'Assigned Doctor'}
                          </h4>
                          <div className="text-sm text-on-surface-variant font-label mb-1">
                            {appointment.specialty || 'General Consultation'}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                            <span className="material-symbols-outlined text-[14px]">event</span>
                            {formatDateTime(appointment.appointmentDate, appointment.appointmentTime)}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold w-fit ${STATUS_STYLE[status] || STATUS_STYLE.pending}`}>
                          {toStatusLabel(status)}
                        </span>
                        <div className="flex gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => navigate('/appointments')}
                            className="flex-1 sm:flex-none border border-outline-variant rounded-lg px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-container"
                          >
                            Manage
                          </button>
                          <button
                            onClick={() => navigate('/messages')}
                            className="flex-1 sm:flex-none bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-medium hover:bg-primary-container shadow-sm"
                          >
                            Message
                          </button>
                        </div>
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

          {/* Booking Activity */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">history</span>
              Booking Activity
            </h3>

            {appointmentsLoading ? (
              <p className="text-sm text-on-surface-variant">Loading activity...</p>
            ) : bookingActivity.length === 0 ? (
              <p className="text-sm text-on-surface-variant">No booking activity yet.</p>
            ) : (
              <div className="space-y-4">
                {bookingActivity.map((appointment) => {
                  const status = String(appointment.status || 'pending');
                  return (
                    <div key={appointment.id} className="flex gap-4 items-start pb-4 border-b border-surface-container last:border-0 last:pb-0">
                      <div className="w-10 h-10 bg-surface-container rounded-lg flex items-center justify-center text-on-surface-variant shrink-0">
                        <span className="material-symbols-outlined">calendar_month</span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold font-body text-sm text-on-surface truncate">
                          {appointment.doctorName || 'Doctor'}
                        </h4>
                        <p className="text-xs text-on-surface-variant font-label mt-1">
                          {formatDateTime(appointment.appointmentDate, appointment.appointmentTime)}
                        </p>
                        <span className={`mt-2 inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_STYLE[status] || STATUS_STYLE.pending}`}>
                          {toStatusLabel(status)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => navigate('/appointments')}
              className="w-full mt-4 py-2 text-sm text-primary font-medium hover:bg-primary/5 rounded-md transition-colors"
            >
              Open Appointments
            </button>
          </div>

          {/* Current Medications */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">pill</span>
              Current Medications
            </h3>

            <div className="space-y-4">
              {[
                { name: 'Lisinopril', dose: '10mg', time: '1 pill daily (Morning)' },
                { name: 'Atorvastatin', dose: '20mg', time: '1 pill daily (Evening)' },
              ].map((med) => (
                <div key={med.name} className="flex gap-4 items-start pb-4 border-b border-surface-container last:border-0 last:pb-0">
                  <div className="w-10 h-10 bg-surface-container rounded-lg flex items-center justify-center text-on-surface-variant shrink-0">
                    <span className="material-symbols-outlined">medication</span>
                  </div>
                  <div>
                    <h4 className="font-bold font-body text-sm text-on-surface">
                      {med.name} <span className="font-normal text-on-surface-variant">{med.dose}</span>
                    </h4>
                    <p className="text-xs text-on-surface-variant font-label mt-1">{med.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate('/messages')}
              className="w-full mt-4 py-2 text-sm text-primary font-medium hover:bg-primary/5 rounded-md transition-colors"
            >
              Request Refill
            </button>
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

      {appointmentsError && (
        <div className="rounded-xl border border-error/30 bg-error-container/60 px-4 py-3 text-sm text-on-error-container">
          {appointmentsError}
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
