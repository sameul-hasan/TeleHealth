import React, {useMemo, useState} from 'react';

const EVENTS = [
  {
    id: 'e1',
    title: 'Cardiology Follow-up with Dr. Nusrat',
    date: '2026-10-24',
    startTime: '09:00',
    endTime: '09:50',
    mode: 'Video Call',
    location: 'Online',
    status: 'Confirmed',
  },
  {
    id: 'e2',
    title: 'Diabetes Counseling Session',
    date: '2026-10-24',
    startTime: '12:30',
    endTime: '13:00',
    mode: 'In-person',
    location: 'Dhanmondi Clinic, Dhaka',
    status: 'Confirmed',
  },
  {
    id: 'e3',
    title: 'Lab Sample Collection',
    date: '2026-10-25',
    startTime: '10:30',
    endTime: '11:00',
    mode: 'In-person',
    location: 'Square Diagnostics, Panthapath',
    status: 'Pending',
  },
  {
    id: 'e4',
    title: 'Tele-consult Review (Hypertension)',
    date: '2026-10-27',
    startTime: '19:30',
    endTime: '20:00',
    mode: 'Video Call',
    location: 'Online',
    status: 'Confirmed',
  },
  {
    id: 'e5',
    title: 'Follow-up with Family Physician',
    date: '2026-10-29',
    startTime: '16:00',
    endTime: '16:30',
    mode: 'Video Call',
    location: 'Online',
    status: 'Tentative',
  },
];

const formatReadableDate = (dateValue) =>
  dateValue.toLocaleDateString([], {weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'});

const parseEventDateTime = (date, time) => new Date(`${date}T${time}:00`);

const startOfWeek = (dateValue) => {
  const date = new Date(dateValue);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfWeek = (dateValue) => {
  const date = startOfWeek(dateValue);
  date.setDate(date.getDate() + 6);
  date.setHours(23, 59, 59, 999);
  return date;
};

const toTimeLabel = (dateString, timeString) =>
  parseEventDateTime(dateString, timeString).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});

const statusStyle = {
  Confirmed: 'bg-secondary-container/40 text-secondary border-secondary/20',
  Pending: 'bg-primary-container/30 text-primary border-primary/20',
  Tentative: 'bg-surface-container text-on-surface-variant border-outline-variant/30',
};

const Schedule = () => {
  const [viewMode, setViewMode] = useState('day');
  const [currentDate, setCurrentDate] = useState(new Date('2026-10-24T08:00:00'));

  const visibleEvents = useMemo(() => {
    const todayStart = new Date(currentDate);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(currentDate);
    todayEnd.setHours(23, 59, 59, 999);

    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);

    return EVENTS.filter((event) => {
      const eventStart = parseEventDateTime(event.date, event.startTime);
      if (viewMode === 'day') {
        return eventStart >= todayStart && eventStart <= todayEnd;
      }
      return eventStart >= weekStart && eventStart <= weekEnd;
    }).sort(
      (first, second) =>
        parseEventDateTime(first.date, first.startTime).getTime() -
        parseEventDateTime(second.date, second.startTime).getTime(),
    );
  }, [viewMode, currentDate]);

  const handlePrevious = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + (viewMode === 'day' ? -1 : -7));
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + (viewMode === 'day' ? 1 : 7));
    setCurrentDate(next);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const headerTitle =
    viewMode === 'day'
      ? formatReadableDate(currentDate)
      : `${formatReadableDate(startOfWeek(currentDate))} - ${formatReadableDate(endOfWeek(currentDate))}`;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Schedule</h1>
          <p className="text-on-surface-variant font-body">Track day or week appointments with working date navigation.</p>
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-sm flex-1 flex flex-col min-h-[600px] overflow-hidden">
        <div className="border-b border-surface-container py-4 px-4 sm:px-6 flex flex-col gap-3 bg-surface-container-low/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold font-headline text-on-surface">{headerTitle}</h2>
            <div className="flex items-center gap-1 bg-surface-container-highest rounded-lg p-1">
              <button
                onClick={handlePrevious}
                className="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-background transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                onClick={handleToday}
                className="text-xs font-bold px-3 py-1 rounded text-on-surface hover:bg-background"
              >
                Today
              </button>
              <button
                onClick={handleNext}
                className="w-8 h-8 flex items-center justify-center rounded text-on-surface-variant hover:bg-background transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>

          <div className="inline-flex border border-outline-variant/30 rounded-lg p-1 bg-surface-container w-fit">
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-1 text-sm font-bold rounded transition-colors ${
                viewMode === 'day' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1 text-sm font-bold rounded transition-colors ${
                viewMode === 'week' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
              }`}
            >
              Week
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-background/30">
          {visibleEvents.length === 0 ? (
            <div className="h-full min-h-52 flex items-center justify-center text-center text-on-surface-variant px-4">
              No events for this {viewMode} view.
            </div>
          ) : (
            <div className="space-y-4">
              {visibleEvents.map((event) => (
                <article
                  key={event.id}
                  className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 sm:p-5 hover:shadow-sm transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-on-surface text-base sm:text-lg">{event.title}</h3>
                      <p className="text-sm text-on-surface-variant mt-1">
                        {formatReadableDate(new Date(`${event.date}T00:00:00`))} • {toTimeLabel(event.date, event.startTime)} -{' '}
                        {toTimeLabel(event.date, event.endTime)}
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border w-fit ${
                        statusStyle[event.status] || statusStyle.Tentative
                      }`}
                    >
                      {event.status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-on-surface-variant bg-surface-container-low rounded-lg px-3 py-2">
                      <span className="material-symbols-outlined text-[18px]">{event.mode === 'Video Call' ? 'videocam' : 'location_on'}</span>
                      {event.mode}
                    </div>
                    <div className="flex items-center gap-2 text-on-surface-variant bg-surface-container-low rounded-lg px-3 py-2">
                      <span className="material-symbols-outlined text-[18px]">pin_drop</span>
                      {event.location}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Schedule;
