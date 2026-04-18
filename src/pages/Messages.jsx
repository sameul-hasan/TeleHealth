import React, {useEffect, useMemo, useRef, useState} from 'react';
import {collection, limit, onSnapshot, query, where} from 'firebase/firestore';
import {useAuth} from '../context/AuthContext';
import {db} from '../firebase';

const SUPPORT_CONVERSATION_ID = 'support';
const STORAGE_PREFIX = 'telehealth:messages:';

const getStorageKey = (uid) => `${STORAGE_PREFIX}${uid}`;

const sanitizeForId = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const getInitialFromName = (name) => {
  const cleaned = String(name || '').replace('Dr. ', '').trim();
  return cleaned.charAt(0).toUpperCase() || 'T';
};

const toAppointmentTimestamp = (appointment) => {
  if (!appointment?.appointmentDate || !appointment?.appointmentTime) return 0;
  const parsed = new Date(`${appointment.appointmentDate}T${appointment.appointmentTime}:00`);
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
};

const formatListTime = (timestamp) => {
  if (!timestamp) return 'Now';

  const date = new Date(timestamp);
  const now = new Date();

  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return date.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  }

  return date.toLocaleDateString([], {month: 'short', day: 'numeric'});
};

const formatMessageTime = (timestamp) => {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
};

const buildStarterText = (conversation, userRole) => {
  if (conversation.id === SUPPORT_CONVERSATION_ID) {
    return 'Welcome to TeleHealth Support. Ask about appointments, records, billing, or account access.';
  }

  if (userRole === 'patient') {
    return `Hello from ${conversation.name}. Share your update anytime and we will respond shortly.`;
  }

  return `Thread opened for ${conversation.name}. You can continue care updates from here.`;
};

const buildAutoReply = (conversation, userText, userRole) => {
  const normalized = String(userText || '').toLowerCase();

  if (conversation.id === SUPPORT_CONVERSATION_ID) {
    if (normalized.includes('appointment') || normalized.includes('book')) {
      return 'Appointments are synced in real time. Open the Appointments page to book, update, or cancel instantly.';
    }
    if (normalized.includes('payment') || normalized.includes('bill')) {
      return 'For billing questions, open Payments and share the reference ID shown after checkout.';
    }
    if (normalized.includes('login') || normalized.includes('auth') || normalized.includes('password')) {
      return 'If sign in fails, double-check Firebase Auth Email/Password is enabled and try again.';
    }
    return 'Support received your message. We logged your request and will continue assisting in this thread.';
  }

  if (userRole === 'patient') {
    if (normalized.includes('pain') || normalized.includes('fever') || normalized.includes('pressure')) {
      return 'Please share your latest symptoms and vitals. If condition is urgent, visit nearest emergency support immediately.';
    }
    if (normalized.includes('report') || normalized.includes('test') || normalized.includes('lab')) {
      return 'Please upload the report in Medical Records and mention the file name here so we can review quickly.';
    }
    return 'Thanks for the update. Your message is noted and we will follow up with the next care step.';
  }

  return 'Message received. Keep this thread active for faster care coordination and status tracking.';
};

const Messages = () => {
  const {currentUser, userRole} = useAuth();

  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);

  const [messagesByConversation, setMessagesByConversation] = useState({});
  const [unreadByConversation, setUnreadByConversation] = useState({});

  const [activeConversationId, setActiveConversationId] = useState(SUPPORT_CONVERSATION_ID);
  const [draft, setDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showListOnMobile, setShowListOnMobile] = useState(true);
  const [typingConversationId, setTypingConversationId] = useState('');

  const activeConversationIdRef = useRef(SUPPORT_CONVERSATION_ID);
  const messageCounterRef = useRef(0);
  const timeoutIdsRef = useRef([]);

  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  const nextMessageId = () => {
    messageCounterRef.current += 1;
    return `msg-${Date.now()}-${messageCounterRef.current}`;
  };

  useEffect(() => {
    if (!currentUser?.uid) {
      setMessagesByConversation({});
      setUnreadByConversation({});
      setActiveConversationId(SUPPORT_CONVERSATION_ID);
      return;
    }

    try {
      const raw = window.localStorage.getItem(getStorageKey(currentUser.uid));
      if (!raw) {
        setMessagesByConversation({});
        setUnreadByConversation({});
        return;
      }

      const parsed = JSON.parse(raw);

      if (parsed && typeof parsed === 'object' && parsed.messagesByConversation) {
        setMessagesByConversation(parsed.messagesByConversation);
        setUnreadByConversation(parsed.unreadByConversation || {});
        return;
      }

      if (parsed && typeof parsed === 'object') {
        setMessagesByConversation(parsed);
        setUnreadByConversation({});
        return;
      }

      setMessagesByConversation({});
      setUnreadByConversation({});
    } catch (error) {
      console.error('Failed to parse stored messages:', error);
      setMessagesByConversation({});
      setUnreadByConversation({});
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!currentUser?.uid) return;

    try {
      window.localStorage.setItem(
        getStorageKey(currentUser.uid),
        JSON.stringify({
          messagesByConversation,
          unreadByConversation,
        }),
      );
    } catch (error) {
      console.error('Failed to save messages locally:', error);
    }
  }, [messagesByConversation, unreadByConversation, currentUser?.uid]);

  useEffect(() => {
    if (!currentUser?.uid) {
      setContacts([]);
      setContactsLoading(false);
      return undefined;
    }

    setContactsLoading(true);

    const appointmentsRef = collection(db, 'appointments');
    const contactsQuery =
      userRole === 'patient'
        ? query(appointmentsRef, where('patientId', '==', currentUser.uid), limit(180))
        : query(appointmentsRef, limit(180));

    const unsubscribe = onSnapshot(
      contactsQuery,
      (snapshot) => {
        const contactMap = new Map();

        snapshot.docs.forEach((snapshotDoc) => {
          const appointment = snapshotDoc.data();
          const appointmentTimestamp = toAppointmentTimestamp(appointment);

          if (userRole === 'patient') {
            const doctorName = appointment.doctorName || 'Care Team Doctor';
            const doctorId = sanitizeForId(doctorName) || 'doctor';
            const conversationId = `doctor-${doctorId}`;

            const existing = contactMap.get(conversationId);
            if (!existing || appointmentTimestamp > existing.lastInteractionAt) {
              contactMap.set(conversationId, {
                id: conversationId,
                name: doctorName,
                desc: `${appointment.specialty || 'General'} • Doctor`,
                online: appointment.status === 'confirmed' || appointment.status === 'pending',
                lastInteractionAt: appointmentTimestamp,
              });
            }

            return;
          }

          const patientName = appointment.patientName || appointment.patientEmail || 'Patient';
          const patientId = appointment.patientId || sanitizeForId(appointment.patientEmail || patientName) || 'patient';
          const conversationId = `patient-${patientId}`;

          const existing = contactMap.get(conversationId);
          if (!existing || appointmentTimestamp > existing.lastInteractionAt) {
            contactMap.set(conversationId, {
              id: conversationId,
              name: patientName,
              desc: `${appointment.specialty || 'General'} • Patient`,
              online: appointment.status !== 'cancelled',
              lastInteractionAt: appointmentTimestamp,
            });
          }
        });

        const nextContacts = Array.from(contactMap.values()).sort(
          (first, second) => second.lastInteractionAt - first.lastInteractionAt,
        );

        setContacts(nextContacts);
        setContactsLoading(false);
      },
      (error) => {
        console.error('Failed to load message contacts from appointments:', error);
        setContacts([]);
        setContactsLoading(false);
      },
    );

    return unsubscribe;
  }, [currentUser?.uid, userRole]);

  const supportConversation = useMemo(
    () => ({
      id: SUPPORT_CONVERSATION_ID,
      name: 'TeleHealth Support BD',
      desc: 'System support',
      online: true,
      lastInteractionAt: Date.now(),
    }),
    [],
  );

  useEffect(() => {
    if (!currentUser?.uid) return;

    const requiredConversations = [supportConversation, ...contacts];

    setMessagesByConversation((current) => {
      let hasChanges = false;
      const next = {...current};

      requiredConversations.forEach((conversation) => {
        if (!Array.isArray(next[conversation.id])) {
          next[conversation.id] = [
            {
              id: nextMessageId(),
              sender: 'other',
              text: buildStarterText(conversation, userRole),
              timestamp: Date.now(),
            },
          ];
          hasChanges = true;
        }
      });

      return hasChanges ? next : current;
    });
  }, [contacts, supportConversation, currentUser?.uid, userRole]);

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  const conversations = useMemo(() => {
    const merged = [supportConversation, ...contacts.filter((contact) => contact.id !== SUPPORT_CONVERSATION_ID)];

    return merged
      .map((conversation) => {
        const messages = messagesByConversation[conversation.id] || [];
        const lastMessage = messages[messages.length - 1];
        const lastActivity = lastMessage?.timestamp || conversation.lastInteractionAt || 0;
        const preview = lastMessage?.text || buildStarterText(conversation, userRole);

        return {
          ...conversation,
          messages,
          preview,
          unread: Boolean(unreadByConversation[conversation.id]),
          listTime: formatListTime(lastActivity),
          lastActivity,
        };
      })
      .sort((first, second) => {
        if (first.id === SUPPORT_CONVERSATION_ID) return -1;
        if (second.id === SUPPORT_CONVERSATION_ID) return 1;
        return second.lastActivity - first.lastActivity;
      });
  }, [supportConversation, contacts, messagesByConversation, unreadByConversation, userRole]);

  const filteredConversations = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    if (!search) return conversations;

    return conversations.filter((conversation) =>
      `${conversation.name} ${conversation.desc} ${conversation.preview}`.toLowerCase().includes(search),
    );
  }, [conversations, searchQuery]);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) || filteredConversations[0] || null,
    [conversations, filteredConversations, activeConversationId],
  );

  const activeMessages = activeConversation ? messagesByConversation[activeConversation.id] || [] : [];

  useEffect(() => {
    if (!conversations.length) {
      setActiveConversationId('');
      return;
    }

    const hasActiveConversation = conversations.some(
      (conversation) => conversation.id === activeConversationId,
    );

    if (!hasActiveConversation) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  const appendMessage = (conversationId, message) => {
    setMessagesByConversation((current) => {
      const existing = Array.isArray(current[conversationId]) ? current[conversationId] : [];
      return {
        ...current,
        [conversationId]: [...existing, message],
      };
    });
  };

  const openConversation = (conversationId) => {
    setActiveConversationId(conversationId);
    setUnreadByConversation((current) => ({
      ...current,
      [conversationId]: false,
    }));
    setShowListOnMobile(false);
  };

  const handleSendMessage = () => {
    const content = draft.trim();
    if (!content || !activeConversation) return;

    const sentTimestamp = Date.now();
    const conversationId = activeConversation.id;

    appendMessage(conversationId, {
      id: nextMessageId(),
      sender: 'user',
      text: content,
      timestamp: sentTimestamp,
    });

    setUnreadByConversation((current) => ({
      ...current,
      [conversationId]: false,
    }));
    setDraft('');
    setTypingConversationId(conversationId);

    const autoReplyText = buildAutoReply(activeConversation, content, userRole);
    const timeoutId = window.setTimeout(() => {
      setTypingConversationId((current) => (current === conversationId ? '' : current));

      appendMessage(conversationId, {
        id: nextMessageId(),
        sender: 'other',
        text: autoReplyText,
        timestamp: Date.now(),
      });

      if (activeConversationIdRef.current !== conversationId) {
        setUnreadByConversation((current) => ({
          ...current,
          [conversationId]: true,
        }));
      }
    }, 900 + Math.floor(Math.random() * 600));

    timeoutIdsRef.current.push(timeoutId);
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full max-w-6xl mx-auto flex flex-col pb-8">
      <div className="flex flex-wrap justify-between items-end mb-6 gap-3">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Messages</h1>
          <p className="text-on-surface-variant font-body mb-2 md:mb-0">
            Dynamic messaging with live contact sources and instant auto-responses.
          </p>
        </div>
        <button
          onClick={() => setShowListOnMobile(true)}
          className="bg-primary text-on-primary rounded-lg px-4 py-2 font-bold shadow-sm hover:bg-primary-container transition-colors flex items-center gap-2 text-sm shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">chat_add_on</span>
          Open Conversations
        </button>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-sm flex-1 flex overflow-hidden lg:h-[600px]">
        <div
          className={`w-full lg:w-1/3 border-r border-surface-container flex-col bg-surface-container-low/30 h-full ${
            showListOnMobile ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="p-4 border-b border-surface-container bg-surface-container-lowest sticky top-0">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-4 py-2 bg-surface-container border-transparent rounded-lg text-sm text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all block"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
            {contactsLoading ? (
              <div className="px-4 py-8 text-sm text-on-surface-variant">Loading conversations...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="px-4 py-8 text-sm text-on-surface-variant">No conversation matched your search.</div>
            ) : (
              filteredConversations.map((conversation) => {
                const isActive = conversation.id === activeConversation?.id;

                return (
                  <button
                    key={conversation.id}
                    onClick={() => openConversation(conversation.id)}
                    className={`w-full p-4 border-b border-surface-container text-left transition-colors flex gap-3 ${
                      isActive
                        ? 'bg-primary/5 border-l-4 border-l-primary'
                        : 'hover:bg-surface-container/50 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="relative">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border shadow-sm ${
                          isActive
                            ? 'bg-primary text-on-primary border-primary-container'
                            : 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30'
                        }`}
                      >
                        {getInitialFromName(conversation.name)}
                      </div>
                      {conversation.unread && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full border-2 border-surface-container-lowest" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h4 className={`text-sm truncate ${conversation.unread ? 'font-bold text-on-surface' : 'font-medium text-on-surface'}`}>
                          {conversation.name}
                        </h4>
                        <span className={`text-[10px] shrink-0 ${conversation.unread ? 'font-bold text-primary' : 'text-on-surface-variant'}`}>
                          {conversation.listTime}
                        </span>
                      </div>
                      <div className="text-xs font-label text-on-surface-variant mb-1">{conversation.desc}</div>
                      <p className={`text-xs truncate ${conversation.unread ? 'font-medium text-on-surface' : 'text-on-surface-variant'}`}>
                        {conversation.preview}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className={`flex-1 flex-col h-full bg-background/20 relative ${showListOnMobile ? 'hidden lg:flex' : 'flex'}`}>
          {activeConversation ? (
            <>
              <div className="p-4 border-b border-surface-container bg-surface-container-lowest flex justify-between items-center sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowListOnMobile(true)}
                    className="lg:hidden text-on-surface-variant"
                    aria-label="Back to conversation list"
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold">
                      {getInitialFromName(activeConversation.name)}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-container-lowest ${
                        activeConversation.online ? 'bg-secondary' : 'bg-outline'
                      }`}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-on-surface font-headline leading-tight">{activeConversation.name}</h3>
                    <p className="text-xs font-label text-on-surface-variant">
                      {activeConversation.desc} • {activeConversation.online ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-primary hover:bg-primary-container/20 flex items-center justify-center transition-colors">
                    <span className="material-symbols-outlined text-[20px]">videocam</span>
                  </button>
                  <button className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant hover:text-primary hover:bg-primary-container/20 flex items-center justify-center transition-colors">
                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar flex flex-col">
                <div className="text-center font-label text-xs uppercase tracking-wider text-outline mb-4 bg-surface-container py-1 px-4 rounded-full self-center">
                  Today
                </div>

                {activeMessages.map((message) => {
                  const isUser = message.sender === 'user';

                  return (
                    <div
                      key={message.id}
                      className={`flex items-end gap-2 max-w-[90%] sm:max-w-[85%] ${isUser ? 'self-end' : 'self-start'}`}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-full bg-primary mb-1 shrink-0 flex items-center justify-center text-on-primary text-xs font-bold">
                          {getInitialFromName(activeConversation.name)}
                        </div>
                      )}
                      <div>
                        <div
                          className={`p-3 rounded-2xl text-sm ${
                            isUser
                              ? 'bg-primary text-on-primary rounded-br-sm shadow-sm'
                              : 'bg-surface-container-low border border-outline-variant/30 text-on-surface rounded-bl-sm'
                          }`}
                        >
                          {message.text}
                        </div>
                        <div className={`text-[10px] text-on-surface-variant mt-1.5 ${isUser ? 'text-right mr-1' : 'ml-1'}`}>
                          {formatMessageTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {typingConversationId === activeConversation.id && (
                  <div className="self-start rounded-2xl rounded-bl-sm border border-outline-variant/25 bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">
                    Typing a response...
                  </div>
                )}
              </div>

              <div className="p-4 bg-surface-container-lowest border-t border-surface-container">
                <div className="flex items-end gap-2 bg-surface-container-low rounded-xl pr-2 border border-outline-variant/30 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all overflow-hidden p-1 shadow-inner">
                  <button className="p-2 text-on-surface-variant hover:text-primary transition-colors h-10 w-10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">attach_file</span>
                  </button>
                  <textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Type your message..."
                    className="flex-1 bg-transparent border-transparent resize-none focus:ring-0 max-h-32 text-sm py-3 px-1 text-on-surface custom-scrollbar"
                    rows={1}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!draft.trim()}
                    className="p-2 mb-1 mr-1 bg-primary text-on-primary rounded-lg shadow-sm hover:bg-primary-container transition-colors h-10 w-10 flex items-center justify-center shrink-0 disabled:opacity-50"
                    aria-label="Send message"
                  >
                    <span className="material-symbols-outlined text-[18px]">send</span>
                  </button>
                </div>
                <div className="text-center mt-2 font-label text-[10px] text-on-surface-variant w-full flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-[12px]">lock</span> Encrypted healthcare messaging
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-on-surface-variant px-4 text-center">
              No conversation available yet. Book an appointment to auto-create doctor threads.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
