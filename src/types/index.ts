export type Language = 'ar' | 'en';

export type SpecialtyId =
  | 'cardiology'
  | 'dentistry'
  | 'pediatrics'
  | 'ophthalmology'
  | 'dermatology'
  | 'orthopedics'
  | 'obgyn'
  | 'ent';

export type VisitType = 'in_person' | 'online';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type AppView =
  | 'home'
  | 'specialties'
  | 'doctors'
  | 'doctor_details'
  | 'booking'
  | 'appointments'
  | 'notifications'
  | 'profile'
  | 'auth'
  | 'clinic_dashboard';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface Specialty {
  id: SpecialtyId;
  name: LocalizedText;
  description: LocalizedText;
  iconName:
    | 'HeartPulse'
    | 'Smile'
    | 'Baby'
    | 'Eye'
    | 'Sparkles'
    | 'Bone'
    | 'Stethoscope'
    | 'Ear';
}

export interface ClinicBranch {
  id: string;
  name: LocalizedText;
  area: LocalizedText;
  address: LocalizedText;
  city: LocalizedText;
  phone: string;
  lat: number;
  lng: number;
  supportsOnlinePayment: boolean;
  mapsQuery: string;
}

export interface DoctorScheduleDay {
  dayKey: 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri';
  label: LocalizedText;
  enabled: boolean;
  startHour: string;
  endHour: string;
  slots: string[];
}

export interface DoctorReview {
  id: string;
  doctorId: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Doctor {
  id: string;
  name: LocalizedText;
  title: LocalizedText;
  specialtyId: SpecialtyId;
  imageUrl?: string;
  initials: string;
  accentTone: 'blue' | 'teal' | 'slate' | 'emerald';
  qualifications: LocalizedText;
  bio: LocalizedText;
  experienceYears: number;
  fee: number;
  rating: number;
  reviewCount: number;
  supportsOnline: boolean;
  supportsOnlinePayment: boolean;
  branches: ClinicBranch[];
  schedule: DoctorScheduleDay[];
  nextAvailableLabel: LocalizedText;
  featured: boolean;
}

export interface FamilyMember {
  id: string;
  fullName: string;
  relation: 'spouse' | 'child' | 'parent' | 'sibling';
  age: number;
  phone?: string;
  gender: 'male' | 'female';
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: 'patient' | 'doctor';
  linkedDoctorId?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  bookingCode: string;
  doctorId: string;
  branchId: string;
  userId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  forFamilyMemberId?: string;
  forFamilyRelation?: FamilyMember['relation'];
  visitType: VisitType;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  fee: number;
  paymentMethod: 'clinic' | 'online_card' | 'wallet';
  paymentStatus: 'paid' | 'pay_at_clinic';
  status: AppointmentStatus;
  notes?: string;
  rated?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'confirmed'
  | 'reminder'
  | 'rescheduled'
  | 'cancelled'
  | 'new_slot'
  | 'clinic_message';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: LocalizedText;
  message: LocalizedText;
  createdAt: string;
  read: boolean;
  appointmentId?: string;
  doctorId?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'received';
}

export interface BookingDraft {
  doctorId: string;
  branchId?: string;
  visitType?: VisitType;
  date?: string;
  timeSlot?: string;
  forFamilyMemberId?: string;
  notes?: string;
}
