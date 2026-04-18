import React, {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {useAuth} from '../context/AuthContext';
import {db} from '../firebase';

const CONSULT_TYPES = ['Video Consult', 'In-person Clinic'];

const STATUS_STYLES = {
  pending: 'bg-surface-container text-on-surface-variant border border-outline-variant/20',
  confirmed: 'bg-secondary-container/50 text-secondary border border-secondary/20',
  cancelled: 'bg-error-container/70 text-error border border-error/20',
  completed: 'bg-primary-container/30 text-primary border border-primary/20',
};

const initialFormState = {
  doctorName: '',
  specialty: '',
  appointmentDate: '',
  appointmentTime: '',
  consultType: CONSULT_TYPES[0],
  notes: '',
};

const toStatusLabel = (status) => {
  const normalized = String(status || 'pending');
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const formatDisplayDate = (dateValue) => {
  if (!dateValue) return 'Date TBD';
  const parsed = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateValue;
  return parsed.toLocaleDateString(undefined, {month: 'short', day: '2-digit', year: 'numeric'});
};

const formatDisplayTime = (timeValue) => {
  if (!timeValue) return 'Time TBD';
  const [hourPart, minutePart] = String(timeValue).split(':');
  const hour = Number(hourPart);
  const minute = Number(minutePart);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return timeValue;
  const date = new Date(2000, 0, 1, hour, minute);
  return date.toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'});
};

const getAppointmentTimestamp = (appointment) => {
  const dateValue = appointment.appointmentDate || '9999-12-31';
  const timeValue = appointment.appointmentTime || '23:59';
  return new Date(`${dateValue}T${timeValue}:00`).getTime();
};

const Appointments = () => {
  const {currentUser, userRole} = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [appointments, setAppointments] = useState([]);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [formState, setFormState] = useState(initialFormState);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const shouldOpenBooking = searchParams.get('book') === '1';
    if (shouldOpenBooking && userRole === 'patient') {
      setShowBookingForm(true);
      setActiveTab('upcoming');
    }
  }, [searchParams, userRole]);

  useEffect(() => {
    if (!currentUser) {
      setAppointments([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setErrorMessage('');

    const baseRef = collection(db, 'appointments');
    const appointmentsQuery =
      userRole === 'admin' || userRole === 'doctor'
        ? query(baseRef, limit(200))
        : query(baseRef, where('patientId', '==', currentUser.uid), limit(200));

    const unsubscribe = onSnapshot(
      appointmentsQuery,
      (snapshot) => {
        const nextAppointments = snapshot.docs
          .map((snapshotDoc) => ({
            id: snapshotDoc.id,
            ...snapshotDoc.data(),
          }))
          .sort((first, second) => getAppointmentTimestamp(first) - getAppointmentTimestamp(second));

        setAppointments(nextAppointments);
        setLoading(false);
      },
      (error) => {
        console.error('Failed to read appointments:', error);
        setErrorMessage('Could not load appointments. Please refresh in a moment.');
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [currentUser, userRole]);

  const tabCounts = useMemo(() => {
    const now = Date.now();
    const counts = {upcoming: 0, past: 0, cancelled: 0};

    appointments.forEach((appointment) => {
      if (appointment.status === 'cancelled') {
        counts.cancelled += 1;
        return;
      }

      if (getAppointmentTimestamp(appointment) < now) {
        counts.past += 1;
      } else {
        counts.upcoming += 1;
      }
    });

    return counts;
  }, [appointments]);

  const specialtyOptions = useMemo(() => {
    const unique = new Set(
      appointments
        .map((appointment) => appointment.specialty)
        .filter((specialty) => typeof specialty === 'string' && specialty.trim().length > 0),
    );
    return ['all', ...Array.from(unique).sort()];
  }, [appointments]);

  const visibleAppointments = useMemo(() => {
    const now = Date.now();

    return appointments.filter((appointment) => {
      const isCancelled = appointment.status === 'cancelled';
      const isPast = getAppointmentTimestamp(appointment) < now;

      if (activeTab === 'upcoming' && (isCancelled || isPast)) return false;
      if (activeTab === 'past' && (isCancelled || !isPast)) return false;
      if (activeTab === 'cancelled' && !isCancelled) return false;

      if (specialtyFilter !== 'all' && appointment.specialty !== specialtyFilter) return false;

      return true;
    });
  }, [appointments, activeTab, specialtyFilter]);

  const handleFormChange = (event) => {
    const {name, value} = event.target;
    setFormState((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCreateAppointment = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!currentUser) {
      setErrorMessage('Please sign in again before booking an appointment.');
      return;
    }

    if (!formState.doctorName.trim() || !formState.specialty.trim()) {
      setErrorMessage('Doctor name and specialty are required.');
      return;
    }

    if (!formState.appointmentDate || !formState.appointmentTime) {
      setErrorMessage('Appointment date and time are required.');
      return;
    }

    try {
      setSubmitting(true);

      await addDoc(collection(db, 'appointments'), {
        patientId: currentUser.uid,
        patientName: currentUser.displayName || currentUser.email || 'Patient',
        patientEmail: currentUser.email || '',
        doctorName: formState.doctorName.trim(),
        specialty: formState.specialty.trim(),
        appointmentDate: formState.appointmentDate,
        appointmentTime: formState.appointmentTime,
        consultType: formState.consultType,
        status: 'pending',
        notes: formState.notes.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setFormState(initialFormState);
      setShowBookingForm(false);
      setActiveTab('upcoming');
      if (searchParams.get('book') === '1') {
        setSearchParams({}, {replace: true});
      }
    } catch (error) {
      console.error('Failed to create appointment:', error);
      setErrorMessage('Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    setErrorMessage('');
    try {
      await updateDoc(doc(db, 'appointments', appointmentId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
      setErrorMessage('Could not cancel this appointment right now.');
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Appointments</h1>
          <p className="text-on-surface-variant font-body">Book, track, and manage consultations with your Bangladesh care network.</p>
        </div>
        <button
          onClick={() => {
            setShowBookingForm((current) => {
              const nextValue = !current;
              if (!nextValue && searchParams.get('book') === '1') {
                setSearchParams({}, {replace: true});
              }
              return nextValue;
            });
          }}
          className="bg-primary text-on-primary rounded-lg px-5 py-2.5 font-bold shadow-sm hover:bg-primary-container transition-colors flex items-center gap-2 text-sm"
        >
          <span className="material-symbols-outlined text-[18px]">{showBookingForm ? 'close' : 'add'}</span>
          {showBookingForm ? 'Close Booking' : 'Book New'}
        </button>
      </div>

      {errorMessage && (
        <div className="mb-6 bg-error-container/70 border border-error/20 text-on-error-container px-4 py-3 rounded-lg text-sm">
          {errorMessage}
        </div>
      )}

      {showBookingForm && (
        <form
          onSubmit={handleCreateAppointment}
          className="mb-6 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold font-label uppercase tracking-wider text-on-surface-variant mb-2">
                Doctor Name
              </label>
              <input
                name="doctorName"
                value={formState.doctorName}
                onChange={handleFormChange}
                placeholder="Dr. Nusrat Jahan"
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold font-label uppercase tracking-wider text-on-surface-variant mb-2">
                Specialty
              </label>
              <input
                name="specialty"
                value={formState.specialty}
                onChange={handleFormChange}
                placeholder="Cardiology / Medicine"
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold font-label uppercase tracking-wider text-on-surface-variant mb-2">
                Date
              </label>
              <input
                type="date"
                name="appointmentDate"
                value={formState.appointmentDate}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold font-label uppercase tracking-wider text-on-surface-variant mb-2">
                Time
              </label>
              <input
                type="time"
                name="appointmentTime"
                value={formState.appointmentTime}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold font-label uppercase tracking-wider text-on-surface-variant mb-2">
                Consultation Type
              </label>
              <select
                name="consultType"
                value={formState.consultType}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {CONSULT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold font-label uppercase tracking-wider text-on-surface-variant mb-2">
                Notes (Optional)
              </label>
              <textarea
                rows={3}
                name="notes"
                value={formState.notes}
                onChange={handleFormChange}
                placeholder="Add symptoms or notes for the doctor"
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-bold hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              {submitting ? 'Booking...' : 'Create Appointment'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-surface-container px-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex gap-6 overflow-x-auto no-scrollbar font-body font-medium text-sm">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`py-4 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'upcoming'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Upcoming ({tabCounts.upcoming})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`py-4 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'past'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Past ({tabCounts.past})
            </button>
            <button
              onClick={() => setActiveTab('cancelled')}
              className={`py-4 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'cancelled'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Cancellations ({tabCounts.cancelled})
            </button>
          </div>
          <div className="relative py-3">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px]">
              filter_list
            </span>
            <select
              value={specialtyFilter}
              onChange={(event) => setSpecialtyFilter(event.target.value)}
              className="pl-9 pr-8 py-1.5 bg-surface-container-low border border-outline-variant/30 rounded-md text-sm font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
            >
              {specialtyOptions.map((specialty) => (
                <option key={specialty} value={specialty}>
                  {specialty === 'all' ? 'All Specialties' : specialty}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-background/30">
          {loading && (
            <div className="h-full min-h-40 flex items-center justify-center">
              <div className="text-sm text-on-surface-variant">Loading appointments...</div>
            </div>
          )}

          {!loading && visibleAppointments.length === 0 && (
            <div className="h-full min-h-40 flex items-center justify-center text-center px-4">
              <div>
                <p className="text-on-surface font-bold mb-1">No appointments in this view yet.</p>
                <p className="text-sm text-on-surface-variant">Create one using Book New to verify end-to-end Firestore sync.</p>
              </div>
            </div>
          )}

          {!loading &&
            visibleAppointments.map((appointment) => {
              const status = String(appointment.status || 'pending');
              const dateParts = formatDisplayDate(appointment.appointmentDate).split(' ');
              const patientCanCancel =
                userRole === 'patient' &&
                appointment.patientId === currentUser?.uid &&
                status !== 'cancelled' &&
                status !== 'completed';

              return (
                <div
                  key={appointment.id}
                  className="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-5 w-full md:w-auto">
                    <div className="hidden sm:flex flex-col items-center justify-center bg-surface-container w-16 h-16 rounded-xl border border-outline-variant/20 shrink-0">
                      <span className="font-bold text-lg text-primary">{dateParts[1] || '--'}</span>
                      <span className="text-[10px] font-bold uppercase text-on-surface-variant tracking-wider">
                        {dateParts[0] || 'N/A'}
                      </span>
                    </div>

                    <div className="w-16 h-16 rounded-full bg-primary-container/30 text-primary flex items-center justify-center font-bold border border-outline-variant/20">
                      {(appointment.doctorName || 'DR').slice(0, 2).toUpperCase()}
                    </div>

                    <div className="flex-1">
                      <h4 className="font-headline font-bold text-lg text-on-surface mb-0.5">{appointment.doctorName || 'Doctor TBD'}</h4>
                      <div className="text-sm text-on-surface-variant font-label mb-2">{appointment.specialty || 'General'}</div>

                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-medium font-body text-on-surface-variant">
                        <div className="flex items-center gap-1.5 bg-surface-container/80 px-2.5 py-1 rounded-md">
                          <span className="material-symbols-outlined text-[16px]">event</span>
                          {formatDisplayDate(appointment.appointmentDate)}
                        </div>
                        <div className="flex items-center gap-1.5 bg-surface-container/80 px-2.5 py-1 rounded-md">
                          <span className="material-symbols-outlined text-[16px]">schedule</span>
                          {formatDisplayTime(appointment.appointmentTime)}
                        </div>
                        <div className="flex items-center gap-1.5 bg-surface-container/80 px-2.5 py-1 rounded-md">
                          <span className="material-symbols-outlined text-[16px]">
                            {appointment.consultType === 'Video Consult' ? 'videocam' : 'location_on'}
                          </span>
                          {appointment.consultType || 'Consultation'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-0 border-surface-container">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold w-fit ${STATUS_STYLES[status] || STATUS_STYLES.pending}`}>
                      {toStatusLabel(status)}
                    </span>

                    <div className="flex gap-2 w-full sm:w-auto">
                      {patientCanCancel && (
                        <button
                          onClick={() => handleCancelAppointment(appointment.id)}
                          className="flex-1 md:flex-none border border-error/40 rounded-lg px-4 py-2 text-sm font-bold text-error hover:bg-error-container/40 transition-colors"
                        >
                          Cancel
                        </button>
                      )}

                      <button className="flex-1 md:flex-none bg-primary text-on-primary rounded-lg px-4 py-2 text-sm font-bold hover:bg-primary-container shadow-sm transition-colors flex justify-center items-center gap-1.5">
                        {appointment.consultType === 'Video Consult' ? (
                          <>
                            <span className="material-symbols-outlined text-[16px]">video_call</span>
                            Join Call
                          </>
                        ) : (
                          'Details'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default Appointments;
