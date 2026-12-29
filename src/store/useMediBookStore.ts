import { useCallback, useEffect, useState } from 'react';
import {
  buildInitialAppointments,
  INITIAL_DOCTORS,
  INITIAL_FAMILY,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
} from '../data/seedData';
import {
  Appointment,
  AppointmentStatus,
  Doctor,
  DoctorReview,
  FamilyMember,
  Language,
  NotificationItem,
  NotificationType,
  SupportTicket,
  UserProfile,
  VisitType,
} from '../types';

const STORAGE_KEY = 'medibook_state_v1';

interface PersistedState {
  language: Language;
  users: UserProfile[];
  currentUserId: string | null;
  doctors: Doctor[];
  reviews: DoctorReview[];
  favorites: string[];
  familyMembers: FamilyMember[];
  appointments: Appointment[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function makeDemoUser(): UserProfile {
  return {
    id: 'demo_patient',
    fullName: 'أحمد حسن',
    phone: '01012345678',
    email: 'ahmed@medibook.local',
    passwordHash: 'demo_hash_bypass',
    salt: 'demo_salt',
    role: 'patient',
    createdAt: '2026-12-01T08:00:00Z',
  };
}

function getDefaultState(): PersistedState {
  return {
    language: 'ar',
    users: [makeDemoUser()],
    currentUserId: 'demo_patient',
    doctors: INITIAL_DOCTORS,
    reviews: INITIAL_REVIEWS,
    favorites: ['doc_youssef', 'doc_salma'],
    familyMembers: INITIAL_FAMILY,
    appointments: buildInitialAppointments(),
    notifications: INITIAL_NOTIFICATIONS,
    supportTickets: [],
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    return {
      language: parsed.language === 'en' ? 'en' : 'ar',
      users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : defaults.users,
      currentUserId:
        parsed.currentUserId !== undefined ? parsed.currentUserId : defaults.currentUserId,
      doctors:
        Array.isArray(parsed.doctors) && parsed.doctors.length ? parsed.doctors : defaults.doctors,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : defaults.reviews,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : defaults.favorites,
      familyMembers: Array.isArray(parsed.familyMembers)
        ? parsed.familyMembers
        : defaults.familyMembers,
      appointments: Array.isArray(parsed.appointments)
        ? parsed.appointments
        : defaults.appointments,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : defaults.notifications,
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
    };
  } catch {
    return getDefaultState();
  }
}

export function useMediBookStore() {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
  }, [state.language]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) || null;

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setState((prev) => ({ ...prev, language: prev.language === 'ar' ? 'en' : 'ar' }));
  }, []);

  const pushNotification = useCallback(
    (
      type: NotificationType,
      title: { ar: string; en: string },
      message: { ar: string; en: string },
      meta?: { appointmentId?: string; doctorId?: string }
    ) => {
      const item: NotificationItem = {
        id: `not_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
        appointmentId: meta?.appointmentId,
        doctorId: meta?.doctorId,
      };
      setState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications].slice(0, 60),
      }));
    },
    []
  );

  // Auth actions (local SHA-256 salted storage)
  const registerUser = useCallback(
    async (payload: {
      fullName: string;
      phone: string;
      email: string;
      password: string;
    }): Promise<{ ok: boolean; error?: 'exists' | 'short' | 'required' }> => {
      const email = payload.email.trim().toLowerCase();
      if (!payload.fullName.trim() || !payload.phone.trim() || !email || !payload.password) {
        return { ok: false, error: 'required' };
      }
      if (payload.password.length < 6) {
        return { ok: false, error: 'short' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'exists' };
      }
      const salt = `mb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const passwordHash = await hashPassword(payload.password, salt);
      const user: UserProfile = {
        id: `usr_${Date.now()}`,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email,
        passwordHash,
        salt,
        role: 'patient',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, user],
        currentUserId: user.id,
      }));
      return { ok: true };
    },
    [state.users]
  );

  const loginUser = useCallback(
    async (emailInput: string, password: string): Promise<{ ok: boolean }> => {
      const email = emailInput.trim().toLowerCase();
      const found = state.users.find((u) => u.email.toLowerCase() === email);
      if (!found) return { ok: false };
      if (found.id === 'demo_patient' && password === 'demo123') {
        setState((prev) => ({ ...prev, currentUserId: found.id }));
        return { ok: true };
      }
      const hashed = await hashPassword(password, found.salt);
      if (hashed !== found.passwordHash) return { ok: false };
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      return { ok: true };
    },
    [state.users]
  );

  const loginDemoPatient = useCallback(() => {
    setState((prev) => {
      const hasDemo = prev.users.some((u) => u.id === 'demo_patient');
      return {
        ...prev,
        users: hasDemo ? prev.users : [makeDemoUser(), ...prev.users],
        currentUserId: 'demo_patient',
      };
    });
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const updateProfile = useCallback(
    (patch: { fullName: string; phone: string; email: string }) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === prev.currentUserId
              ? {
                  ...u,
                  fullName: patch.fullName.trim() || u.fullName,
                  phone: patch.phone.trim() || u.phone,
                  email: patch.email.trim().toLowerCase() || u.email,
                }
              : u
          ),
        };
      });
    },
    []
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<{ ok: boolean; reason?: string }> => {
      if (!currentUser) return { ok: false, reason: 'auth' };
      if (newPassword.length < 6) return { ok: false, reason: 'short' };
      if (currentUser.id !== 'demo_patient') {
        const oldHash = await hashPassword(currentPassword, currentUser.salt);
        if (oldHash !== currentUser.passwordHash) return { ok: false, reason: 'invalid' };
      }
      const newSalt = `mb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const newHash = await hashPassword(newPassword, newSalt);
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, salt: newSalt, passwordHash: newHash }
            : u
        ),
      }));
      return { ok: true };
    },
    [currentUser]
  );

  // Favorites
  const toggleFavorite = useCallback((doctorId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(doctorId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== doctorId)
          : [...prev.favorites, doctorId],
      };
    });
  }, []);

  // Family members
  const addFamilyMember = useCallback((member: Omit<FamilyMember, 'id'>) => {
    const newItem: FamilyMember = {
      ...member,
      id: `fam_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      familyMembers: [...prev.familyMembers, newItem],
    }));
  }, []);

  const removeFamilyMember = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((m) => m.id !== id),
    }));
  }, []);

  // Booking CRUD
  const createAppointment = useCallback(
    (payload: {
      doctorId: string;
      branchId: string;
      visitType: VisitType;
      date: string;
      timeSlot: string;
      patientName: string;
      patientPhone: string;
      patientEmail: string;
      forFamilyMemberId?: string;
      forFamilyRelation?: FamilyMember['relation'];
      paymentMethod: Appointment['paymentMethod'];
      notes?: string;
    }): { ok: boolean; appointment?: Appointment; error?: 'slot_taken' } => {
      const slotTaken = state.appointments.some(
        (a) =>
          a.doctorId === payload.doctorId &&
          a.date === payload.date &&
          a.timeSlot === payload.timeSlot &&
          (a.status === 'pending' || a.status === 'confirmed')
      );
      if (slotTaken) return { ok: false, error: 'slot_taken' };

      const doctor = state.doctors.find((d) => d.id === payload.doctorId);
      const fee = doctor ? doctor.fee : 500;
      const codeNum = Math.floor(5000 + Math.random() * 4900);
      const now = new Date().toISOString();
      const apt: Appointment = {
        id: `apt_${Date.now()}`,
        bookingCode: `MB-${codeNum}`,
        doctorId: payload.doctorId,
        branchId: payload.branchId,
        userId: currentUser?.id || 'guest',
        patientName: payload.patientName.trim(),
        patientPhone: payload.patientPhone.trim(),
        patientEmail: payload.patientEmail.trim(),
        forFamilyMemberId: payload.forFamilyMemberId,
        forFamilyRelation: payload.forFamilyRelation,
        visitType: payload.visitType,
        date: payload.date,
        timeSlot: payload.timeSlot,
        fee,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentMethod === 'clinic' ? 'pay_at_clinic' : 'paid',
        status: 'confirmed',
        notes: payload.notes?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      };

      const doctorNameAr = doctor?.name.ar || '';
      const doctorNameEn = doctor?.name.en || '';

      setState((prev) => ({
        ...prev,
        appointments: [apt, ...prev.appointments],
        notifications: [
          {
            id: `not_${Date.now()}`,
            type: 'confirmed',
            title: { ar: 'تأكيد حجز جديد', en: 'Booking confirmed' },
            message: {
              ar: `تم تأكيد موعدك رقم ${apt.bookingCode} مع ${doctorNameAr} يوم ${apt.date} الساعة ${apt.timeSlot}.`,
              en: `Booking ${apt.bookingCode} with ${doctorNameEn} is confirmed for ${apt.date} at ${apt.timeSlot}.`,
            },
            createdAt: now,
            read: false,
            appointmentId: apt.id,
            doctorId: apt.doctorId,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, appointment: apt };
    },
    [currentUser?.id, state.appointments, state.doctors]
  );

  const updateAppointmentStatus = useCallback(
    (appointmentId: string, status: AppointmentStatus, byClinic = false) => {
      const target = state.appointments.find((a) => a.id === appointmentId);
      if (!target) return;
      const doctor = state.doctors.find((d) => d.id === target.doctorId);
      const now = new Date().toISOString();

      let nType: NotificationType = 'confirmed';
      let title = { ar: 'تحديث حالة الموعد', en: 'Appointment updated' };
      let message = {
        ar: `تم تحديث حالة الحجز ${target.bookingCode}.`,
        en: `Booking ${target.bookingCode} status has been updated.`,
      };

      if (status === 'cancelled') {
        nType = 'cancelled';
        title = { ar: 'تم إلغاء الحجز', en: 'Booking cancelled' };
        message = {
          ar: `تم إلغاء موعدك رقم ${target.bookingCode} مع ${doctor?.name.ar || ''}.`,
          en: `Your appointment ${target.bookingCode} with ${doctor?.name.en || ''} was cancelled.`,
        };
      } else if (status === 'confirmed') {
        nType = 'confirmed';
        title = { ar: 'وافقت العيادة على موعدك', en: 'Clinic confirmed your booking' };
        message = {
          ar: `تم قبول الحجز ${target.bookingCode} مع ${doctor?.name.ar || ''} يوم ${target.date} الساعة ${target.timeSlot}.`,
          en: `Booking ${target.bookingCode} with ${doctor?.name.en || ''} is confirmed for ${target.date} at ${target.timeSlot}.`,
        };
      } else if (status === 'rejected') {
        nType = 'cancelled';
        title = { ar: 'تعذّر قبول الموعد', en: 'Booking request declined' };
        message = {
          ar: `نعتذر، تم رفض الموعد ${target.bookingCode}. يرجى اختيار وقت آخر مع ${doctor?.name.ar || ''}.`,
          en: `Booking ${target.bookingCode} was declined. Please choose another slot with ${doctor?.name.en || ''}.`,
        };
      } else if (status === 'completed' && byClinic) {
        nType = 'clinic_message';
        title = { ar: 'تم إتمام الكشف الطبي', en: 'Visit completed' };
        message = {
          ar: `نتمنى لك الشفاء العاجل! يمكنك الآن تقييم تجربتك مع ${doctor?.name.ar || ''}.`,
          en: `We hope your visit went well. You can now rate ${doctor?.name.en || ''}.`,
        };
      }

      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId ? { ...a, status, updatedAt: now } : a
        ),
        notifications: [
          {
            id: `not_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            type: nType,
            title,
            message,
            createdAt: now,
            read: false,
            appointmentId,
            doctorId: target.doctorId,
          },
          ...prev.notifications,
        ],
      }));
    },
    [state.appointments, state.doctors]
  );

  const rescheduleAppointment = useCallback(
    (appointmentId: string, newDate: string, newTimeSlot: string) => {
      const target = state.appointments.find((a) => a.id === appointmentId);
      if (!target) return;
      const doctor = state.doctors.find((d) => d.id === target.doctorId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId
            ? { ...a, date: newDate, timeSlot: newTimeSlot, status: 'confirmed', updatedAt: now }
            : a
        ),
        notifications: [
          {
            id: `not_${Date.now()}`,
            type: 'rescheduled',
            title: { ar: 'تم تعديل موعد الحجز', en: 'Appointment rescheduled' },
            message: {
              ar: `تم تحديث الحجز ${target.bookingCode} مع ${doctor?.name.ar || ''} إلى ${newDate} الساعة ${newTimeSlot}.`,
              en: `Booking ${target.bookingCode} with ${doctor?.name.en || ''} moved to ${newDate} at ${newTimeSlot}.`,
            },
            createdAt: now,
            read: false,
            appointmentId,
            doctorId: target.doctorId,
          },
          ...prev.notifications,
        ],
      }));
    },
    [state.appointments, state.doctors]
  );

  // Reviews
  const addReview = useCallback(
    (payload: {
      doctorId: string;
      patientName: string;
      rating: number;
      comment: string;
      appointmentId?: string;
    }) => {
      const today = new Date().toISOString().slice(0, 10);
      const review: DoctorReview = {
        id: `rev_${Date.now()}`,
        doctorId: payload.doctorId,
        patientName: payload.patientName.trim(),
        rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
        comment: payload.comment.trim(),
        date: today,
      };
      setState((prev) => {
        const nextReviews = [review, ...prev.reviews];
        const docReviews = nextReviews.filter((r) => r.doctorId === payload.doctorId);
        const avg =
          docReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, docReviews.length);
        return {
          ...prev,
          reviews: nextReviews,
          doctors: prev.doctors.map((d) =>
            d.id === payload.doctorId
              ? {
                  ...d,
                  rating: Number(Math.max(4.5, (d.rating * d.reviewCount + review.rating) / (d.reviewCount + 1)).toFixed(1)),
                  reviewCount: d.reviewCount + 1,
                }
              : d
          ),
          appointments: payload.appointmentId
            ? prev.appointments.map((a) =>
                a.id === payload.appointmentId ? { ...a, rated: true } : a
              )
            : prev.appointments,
        };
      });
    },
    []
  );

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  // Clinic schedule management
  const toggleDoctorDay = useCallback(
    (doctorId: string, dayKey: Doctor['schedule'][number]['dayKey']) => {
      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.id !== doctorId
            ? d
            : {
                ...d,
                schedule: d.schedule.map((s) =>
                  s.dayKey !== dayKey ? s : { ...s, enabled: !s.enabled }
                ),
              }
        ),
      }));
    },
    []
  );

  const addDoctorSlot = useCallback(
    (doctorId: string, dayKey: Doctor['schedule'][number]['dayKey'], slot: string) => {
      const normalized = slot.trim();
      if (!/^\d{2}:\d{2}$/.test(normalized)) return false;
      const doctor = state.doctors.find((d) => d.id === doctorId);
      const dayLabel = doctor?.schedule.find((s) => s.dayKey === dayKey)?.label;
      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.id !== doctorId
            ? d
            : {
                ...d,
                schedule: d.schedule.map((s) => {
                  if (s.dayKey !== dayKey) return s;
                  if (s.slots.includes(normalized)) return s;
                  return {
                    ...s,
                    enabled: true,
                    slots: [...s.slots, normalized].sort(),
                  };
                }),
              }
        ),
      }));
      if (doctor) {
        pushNotification(
          'new_slot',
          { ar: 'موعد جديد متاح', en: 'New time slot available' },
          {
            ar: `تم إضافة موعد جديد الساعة ${normalized} يوم ${dayLabel?.ar || ''} لدى ${doctor.name.ar}.`,
            en: `New slot added at ${normalized} on ${dayLabel?.en || ''} with ${doctor.name.en}.`,
          },
          { doctorId }
        );
      }
      return true;
    },
    [pushNotification, state.doctors]
  );

  const removeDoctorSlot = useCallback(
    (doctorId: string, dayKey: Doctor['schedule'][number]['dayKey'], slot: string) => {
      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.id !== doctorId
            ? d
            : {
                ...d,
                schedule: d.schedule.map((s) =>
                  s.dayKey !== dayKey ? s : { ...s, slots: s.slots.filter((t) => t !== slot) }
                ),
              }
        ),
      }));
    },
    []
  );

  const submitSupportTicket = useCallback((subject: string, message: string) => {
    const ticket: SupportTicket = {
      id: `tkt_${Date.now()}`,
      subject: subject.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
      status: 'received',
    };
    setState((prev) => ({
      ...prev,
      supportTickets: [ticket, ...prev.supportTickets],
    }));
  }, []);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return {
    language: state.language,
    setLanguage,
    toggleLanguage,
    currentUser,
    doctors: state.doctors,
    reviews: state.reviews,
    favorites: state.favorites,
    familyMembers: state.familyMembers,
    appointments: state.appointments,
    notifications: state.notifications,
    supportTickets: state.supportTickets,
    unreadCount,
    registerUser,
    loginUser,
    loginDemoPatient,
    logout,
    updateProfile,
    changePassword,
    toggleFavorite,
    addFamilyMember,
    removeFamilyMember,
    createAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
    addReview,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    pushNotification,
    toggleDoctorDay,
    addDoctorSlot,
    removeDoctorSlot,
    submitSupportTicket,
  };
}
