import {
  Appointment,
  ClinicBranch,
  Doctor,
  DoctorReview,
  DoctorScheduleDay,
  FamilyMember,
  NotificationItem,
  Specialty,
} from '../types';

export const SPECIALTIES: Specialty[] = [
  {
    id: 'cardiology',
    name: { ar: 'القلب والأوعية الدموية', en: 'Cardiology' },
    description: {
      ar: 'تشخيص ومتابعة أمراض القلب وضغط الدم وتخطيط القلب.',
      en: 'Heart diagnostics, hypertension care, and preventive cardiology.',
    },
    iconName: 'HeartPulse',
  },
  {
    id: 'dentistry',
    name: { ar: 'الأسنان', en: 'Dentistry' },
    description: {
      ar: 'علاج الأسنان، التقويم، التجميل، وزراعة الأسنان.',
      en: 'Restorative dentistry, orthodontics, cosmetic care, and implants.',
    },
    iconName: 'Smile',
  },
  {
    id: 'pediatrics',
    name: { ar: 'الأطفال وحديثي الولادة', en: 'Pediatrics' },
    description: {
      ar: 'متابعة النمو، التطعيمات، ورعاية الأطفال والرضع.',
      en: 'Child growth monitoring, vaccinations, and newborn care.',
    },
    iconName: 'Baby',
  },
  {
    id: 'ophthalmology',
    name: { ar: 'العيون', en: 'Ophthalmology' },
    description: {
      ar: 'فحص النظر، تصحيح الإبصار، وعلاج أمراض الشبكية.',
      en: 'Vision exams, laser correction, and retinal health.',
    },
    iconName: 'Eye',
  },
  {
    id: 'dermatology',
    name: { ar: 'الجلدية والتناسلية', en: 'Dermatology' },
    description: {
      ar: 'علاج البشرة والشعر والحساسية والإجراءات التجميلية الطبية.',
      en: 'Skin, hair, allergy treatment, and medical dermatology.',
    },
    iconName: 'Sparkles',
  },
  {
    id: 'orthopedics',
    name: { ar: 'العظام والمفاصل', en: 'Orthopedics' },
    description: {
      ar: 'علاج إصابات الملاعب، المفاصل، والعمود الفقري.',
      en: 'Sports injuries, joint care, and spine rehabilitation.',
    },
    iconName: 'Bone',
  },
  {
    id: 'obgyn',
    name: { ar: 'النساء والتوليد', en: 'Obstetrics & Gynecology' },
    description: {
      ar: 'متابعة الحمل، الصحة النسائية، والاستشارات الطبية.',
      en: 'Prenatal care, women’s wellness, and gynecological consultations.',
    },
    iconName: 'Stethoscope',
  },
  {
    id: 'ent',
    name: { ar: 'الأنف والأذن والحنجرة', en: 'ENT' },
    description: {
      ar: 'علاج الجيوب الأنفية، السمع، ومشكلات الصوت والحنجرة.',
      en: 'Sinus care, hearing evaluations, and throat specialists.',
    },
    iconName: 'Ear',
  },
];

const BRANCH_ZAMALEK: ClinicBranch = {
  id: 'br_zamalek',
  name: { ar: 'عيادة الزمالك التخصصية', en: 'Zamalek Specialist Clinic' },
  area: { ar: 'الزمالك', en: 'Zamalek' },
  city: { ar: 'القاهرة', en: 'Cairo' },
  address: {
    ar: '14 شارع البرازيل، الدور الثالث، الزمالك، القاهرة',
    en: '14 Brazil St, 3rd Floor, Zamalek, Cairo',
  },
  phone: '+20 2 2735 4410',
  lat: 30.0626,
  lng: 31.2197,
  supportsOnlinePayment: true,
  mapsQuery: 'Zamalek Cairo Medical Clinic',
};

const BRANCH_NEW_CAIRO: ClinicBranch = {
  id: 'br_newcairo',
  name: { ar: 'مركز التجمع الطبي الحديث', en: 'New Cairo Medical Center' },
  area: { ar: 'التجمع الخامس', en: 'New Cairo' },
  city: { ar: 'القاهرة', en: 'Cairo' },
  address: {
    ar: 'شارع التسعين الشمالي، مبنى ميدي بلزا، التجمع الخامس',
    en: 'North 90th St, MediPlaza Building, New Cairo',
  },
  phone: '+20 2 2618 9020',
  lat: 30.0259,
  lng: 31.4913,
  supportsOnlinePayment: true,
  mapsQuery: 'New Cairo Medical Center North 90',
};

const BRANCH_MAADI: ClinicBranch = {
  id: 'br_maadi',
  name: { ar: 'عيادات المعادي كير', en: 'Maadi Care Clinics' },
  area: { ar: 'المعادي', en: 'Maadi' },
  city: { ar: 'القاهرة', en: 'Cairo' },
  address: {
    ar: '28 شارع 9، بالقرب من ميدان الحرية، المعادي',
    en: '28 Road 9, near El Horreya Square, Maadi',
  },
  phone: '+20 2 2358 7742',
  lat: 29.9602,
  lng: 31.2569,
  supportsOnlinePayment: false,
  mapsQuery: 'Maadi Road 9 Cairo Clinic',
};

const BRANCH_DOKKI: ClinicBranch = {
  id: 'br_dokki',
  name: { ar: 'مركز الدقي الاستشاري', en: 'Dokki Consultant Center' },
  area: { ar: 'الدقي', en: 'Dokki' },
  city: { ar: 'الجيزة', en: 'Giza' },
  address: {
    ar: '92 شارع التحرير، برج الأطباء، الدقي، الجيزة',
    en: '92 El Tahrir St, Doctors Tower, Dokki, Giza',
  },
  phone: '+20 2 3748 1190',
  lat: 30.038,
  lng: 31.2116,
  supportsOnlinePayment: true,
  mapsQuery: 'Dokki Tahrir Street Medical Tower',
};

const BRANCH_SHEIKH_ZAYED: ClinicBranch = {
  id: 'br_zayed',
  name: { ar: 'مستشفى زايد التخصصي - العيادات', en: 'Zayed Specialist Outpatient' },
  area: { ar: 'الشيخ زايد', en: 'Sheikh Zayed' },
  city: { ar: 'الجيزة', en: 'Giza' },
  address: {
    ar: 'المحور المركزي، مجمع الكيان الطبي، الشيخ زايد',
    en: 'Central Axis, Al Kayan Medical Complex, Sheikh Zayed',
  },
  phone: '+20 2 3850 6120',
  lat: 30.045,
  lng: 30.978,
  supportsOnlinePayment: true,
  mapsQuery: 'Sheikh Zayed Central Axis Medical Complex',
};

function makeSchedule(pattern: 'morning' | 'evening' | 'mixed'): DoctorScheduleDay[] {
  const days: Array<{ key: DoctorScheduleDay['dayKey']; ar: string; en: string }> = [
    { key: 'sat', ar: 'السبت', en: 'Saturday' },
    { key: 'sun', ar: 'الأحد', en: 'Sunday' },
    { key: 'mon', ar: 'الاثنين', en: 'Monday' },
    { key: 'tue', ar: 'الثلاثاء', en: 'Tuesday' },
    { key: 'wed', ar: 'الأربعاء', en: 'Wednesday' },
    { key: 'thu', ar: 'الخميس', en: 'Thursday' },
    { key: 'fri', ar: 'الجمعة', en: 'Friday' },
  ];

  const morningSlots = ['09:30', '10:00', '10:30', '11:00', '12:00', '13:00'];
  const eveningSlots = ['16:00', '16:30', '17:00', '17:30', '18:00', '19:00'];
  const mixedSlots = ['11:00', '11:30', '13:00', '15:30', '16:30', '18:00'];

  return days.map((d) => {
    if (d.key === 'fri') {
      return {
        dayKey: d.key,
        label: { ar: d.ar, en: d.en },
        enabled: false,
        startHour: '10:00',
        endHour: '14:00',
        slots: [],
      };
    }
    if (pattern === 'morning') {
      const enabled = d.key !== 'thu';
      return {
        dayKey: d.key,
        label: { ar: d.ar, en: d.en },
        enabled,
        startHour: '09:30',
        endHour: '14:00',
        slots: enabled ? morningSlots : [],
      };
    }
    if (pattern === 'evening') {
      const enabled = d.key !== 'sun';
      return {
        dayKey: d.key,
        label: { ar: d.ar, en: d.en },
        enabled,
        startHour: '16:00',
        endHour: '20:00',
        slots: enabled ? eveningSlots : [],
      };
    }
    return {
      dayKey: d.key,
      label: { ar: d.ar, en: d.en },
      enabled: true,
      startHour: '11:00',
      endHour: '19:00',
      slots: mixedSlots,
    };
  });
}

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'doc_youssef',
    name: { ar: 'د. يوسف الرايز', en: 'Dr. Youssef Al-Rayez' },
    title: {
      ar: 'استشاري أمراض القلب والأوعية الدموية',
      en: 'Senior Consultant Cardiologist',
    },
    specialtyId: 'cardiology',
    imageUrl: '/src/assets/images/doctor_male_cardio_1798541609002.jpg',
    initials: 'YR',
    accentTone: 'blue',
    qualifications: {
      ar: 'دكتوراه أمراض القلب - جامعة القاهرة، زميل الكلية الملكية لأطباء القلب (لندن).',
      en: 'MD in Cardiology (Cairo University), Fellow of the Royal College of Physicians (London).',
    },
    bio: {
      ar: 'خبرة واسعة في تشخيص وعلاج أمراض الشرايين التاجية وارتفاع ضغط الدم واضطراب نبض القلب مع متابعة وقائية دقيقة.',
      en: 'Specialized in preventive cardiology, coronary artery diagnostics, hypertension, and non-invasive heart imaging.',
    },
    experienceYears: 18,
    fee: 650,
    rating: 4.9,
    reviewCount: 142,
    supportsOnline: true,
    supportsOnlinePayment: true,
    branches: [BRANCH_ZAMALEK, BRANCH_NEW_CAIRO],
    schedule: makeSchedule('mixed'),
    nextAvailableLabel: { ar: 'اليوم · 16:30', en: 'Today · 16:30' },
    featured: true,
  },
  {
    id: 'doc_layla',
    name: { ar: 'د. ليلى المنصوري', en: 'Dr. Layla Al-Mansoori' },
    title: {
      ar: 'أخصائية طب الأطفال وحديثي الولادة',
      en: 'Pediatric & Newborn Specialist',
    },
    specialtyId: 'pediatrics',
    imageUrl: '/src/assets/images/doctor_female_pediatrics_1798541609474.jpg',
    initials: 'LM',
    accentTone: 'teal',
    qualifications: {
      ar: 'ماجستير طب الأطفال - جامعة عين شمس، عضو الجمعية العربية لطب الأطفال.',
      en: 'MSc in Pediatrics (Ain Shams University), Member of the Arab Pediatric Society.',
    },
    bio: {
      ar: 'رعاية شاملة للأطفال منذ الولادة تشمل متابعة النمو والتغذية والتطعيمات وعلاج حساسية الصدر بأسلوب هادئ مطمئن للأسرة.',
      en: 'Compassionate care from infancy through adolescence, covering growth tracking, vaccines, nutrition, and respiratory wellness.',
    },
    experienceYears: 12,
    fee: 450,
    rating: 4.9,
    reviewCount: 198,
    supportsOnline: true,
    supportsOnlinePayment: true,
    branches: [BRANCH_NEW_CAIRO, BRANCH_MAADI],
    schedule: makeSchedule('morning'),
    nextAvailableLabel: { ar: 'غداً · 10:00', en: 'Tomorrow · 10:00' },
    featured: true,
  },
  {
    id: 'doc_sinar',
    name: { ar: 'د. سينار الفايد', en: 'Dr. Sinar Al-Fayed' },
    title: {
      ar: 'أخصائي طب وتجميل وزراعة الأسنان',
      en: 'Cosmetic & Implant Dentist',
    },
    specialtyId: 'dentistry',
    imageUrl: '/src/assets/images/doctor_male_dental_1798541608484.jpg',
    initials: 'SF',
    accentTone: 'blue',
    qualifications: {
      ar: 'بكالوريوس طب الفم والأسنان، دبلوم زراعة وتجميل الأسنان الرقمي.',
      en: 'BDS in Dental Surgery, Diploma in Digital Implantology & Prosthodontics.',
    },
    bio: {
      ar: 'تقديم خطط علاجية واضحة دون ألم باستخدام أحدث تقنيات التصوير الرقمي للابتسامة وتجميل وزراعة الأسنان.',
      en: 'Patient-first restorative dentistry focused on pain-free procedures, digital smile design, and durable dental implants.',
    },
    experienceYears: 10,
    fee: 400,
    rating: 4.8,
    reviewCount: 114,
    supportsOnline: false,
    supportsOnlinePayment: true,
    branches: [BRANCH_MAADI, BRANCH_ZAMALEK],
    schedule: makeSchedule('evening'),
    nextAvailableLabel: { ar: 'اليوم · 17:00', en: 'Today · 17:00' },
    featured: true,
  },
  {
    id: 'doc_salma',
    name: { ar: 'د. سلمى الفاسي', en: 'Dr. Salma Al-Fassi' },
    title: {
      ar: 'استشارية الأمراض الجلدية والعناية الطبية بالبشرة',
      en: 'Consultant Dermatologist',
    },
    specialtyId: 'dermatology',
    imageUrl: '/src/assets/images/doctor_female_derma_1798541610003.jpg',
    initials: 'SA',
    accentTone: 'emerald',
    qualifications: {
      ar: 'دكتوراه الأمراض الجلدية والتجميل الطبي، شهادة البورد الأوروبي للجلدية.',
      en: 'PhD in Dermatology & Venereology, European Board-Certified Dermatologist.',
    },
    bio: {
      ar: 'تشخيص دقيق لمشكلات البشرة والشعر المزمنة والأكزيما وحب الشباب مع خطط علاجية مبنية على الدليل الطبي.',
      en: 'Evidence-based management of acne, eczema, hair loss, and clinical skin health with tailored follow-up plans.',
    },
    experienceYears: 14,
    fee: 550,
    rating: 4.9,
    reviewCount: 164,
    supportsOnline: true,
    supportsOnlinePayment: true,
    branches: [BRANCH_ZAMALEK, BRANCH_SHEIKH_ZAYED],
    schedule: makeSchedule('mixed'),
    nextAvailableLabel: { ar: 'اليوم · 18:00', en: 'Today · 18:00' },
    featured: true,
  },
  {
    id: 'doc_omar',
    name: { ar: 'د. عمر الفارسي', en: 'Dr. Omar Al-Farsi' },
    title: {
      ar: 'استشاري جراحة العظام والمفاصل وإصابات الملاعب',
      en: 'Orthopedic & Joint Surgeon',
    },
    specialtyId: 'orthopedics',
    imageUrl: '/src/assets/images/doctor_male_ortho_1798541610079.jpg',
    initials: 'OF',
    accentTone: 'slate',
    qualifications: {
      ar: 'دكتوراه جراحة العظام - جامعة الإسكندرية، زمالة مناظير الركبة والكتف (ألمانيا).',
      en: 'MD in Orthopedics, Fellowship in Arthroscopy & Sports Medicine (Germany).',
    },
    bio: {
      ar: 'علاج آلام المفاصل والعمود الفقري وإصابات الرباط الصليبي باستخدام أحدث بروتوكولات العلاج التحفظي والتأهيل.',
      en: 'Focused on joint preservation, sports injury rehabilitation, and minimally invasive orthopedic care.',
    },
    experienceYears: 21,
    fee: 700,
    rating: 4.8,
    reviewCount: 129,
    supportsOnline: true,
    supportsOnlinePayment: true,
    branches: [BRANCH_DOKKI, BRANCH_SHEIKH_ZAYED],
    schedule: makeSchedule('evening'),
    nextAvailableLabel: { ar: 'غداً · 16:00', en: 'Tomorrow · 16:00' },
    featured: true,
  },
  {
    id: 'doc_nadia',
    name: { ar: 'د. نادية حسن', en: 'Dr. Nadia Hassan' },
    title: {
      ar: 'استشارية طب وجراحة العيون',
      en: 'Consultant Ophthalmologist',
    },
    specialtyId: 'ophthalmology',
    initials: 'NH',
    accentTone: 'blue',
    qualifications: {
      ar: 'ماجستير ودكتوراه طب العيون، زمالة تصحيح الإبصار والليزك.',
      en: 'MD in Ophthalmology, Refractive & Corneal Care Fellowship.',
    },
    bio: {
      ar: 'فحوصات شاملة للشبكية وضغط العين وتصحيح النظر بدقة عالية للأطفال والبالغين.',
      en: 'Comprehensive eye exams, dry-eye therapy, glaucoma screening, and refractive evaluations.',
    },
    experienceYears: 15,
    fee: 500,
    rating: 4.7,
    reviewCount: 89,
    supportsOnline: false,
    supportsOnlinePayment: false,
    branches: [BRANCH_MAADI, BRANCH_DOKKI],
    schedule: makeSchedule('morning'),
    nextAvailableLabel: { ar: 'غداً · 11:00', en: 'Tomorrow · 11:00' },
    featured: false,
  },
  {
    id: 'doc_mona',
    name: { ar: 'د. منى الخطيب', en: 'Dr. Mona Al-Khatib' },
    title: {
      ar: 'استشارية النساء والتوليد ومتابعة الحمل',
      en: 'OB/GYN Consultant',
    },
    specialtyId: 'obgyn',
    initials: 'MK',
    accentTone: 'teal',
    qualifications: {
      ar: 'دكتوراه النساء والتوليد - جامعة القاهرة، عضوية الكلية الملكية (MRCOG).',
      en: 'MD in OB/GYN (Cairo University), Member of the Royal College (MRCOG).',
    },
    bio: {
      ar: 'متابعة دقيقة للحمل العالي والطبيعي والاستشارات الوقائية لصحة المرأة في جميع المراحل.',
      en: 'Dedicated prenatal monitoring, preventive women’s health screening, and supportive maternity guidance.',
    },
    experienceYears: 16,
    fee: 600,
    rating: 4.9,
    reviewCount: 156,
    supportsOnline: true,
    supportsOnlinePayment: true,
    branches: [BRANCH_NEW_CAIRO, BRANCH_SHEIKH_ZAYED],
    schedule: makeSchedule('mixed'),
    nextAvailableLabel: { ar: 'اليوم · 15:30', en: 'Today · 15:30' },
    featured: false,
  },
  {
    id: 'doc_karim',
    name: { ar: 'د. كريم السيد', en: 'Dr. Karim El-Sayed' },
    title: {
      ar: 'أخصائي الأنف والأذن والحنجرة',
      en: 'ENT Specialist',
    },
    specialtyId: 'ent',
    initials: 'KS',
    accentTone: 'emerald',
    qualifications: {
      ar: 'ماجستير الأنف والأذن والحنجرة ومناظير الجيوب الأنفية.',
      en: 'MSc in Otolaryngology, Endoscopic Sinus & Allergy Specialist.',
    },
    bio: {
      ar: 'علاج التهابات الجيوب الأنفية المزمنة وحساسية الأنف ومشكلات السمع والبلع للكبار والأطفال.',
      en: 'Modern treatment for chronic sinusitis, nasal allergies, hearing issues, and pediatric ENT care.',
    },
    experienceYears: 11,
    fee: 420,
    rating: 4.7,
    reviewCount: 74,
    supportsOnline: true,
    supportsOnlinePayment: false,
    branches: [BRANCH_DOKKI, BRANCH_MAADI],
    schedule: makeSchedule('evening'),
    nextAvailableLabel: { ar: 'غداً · 17:30', en: 'Tomorrow · 17:30' },
    featured: false,
  },
];

export const INITIAL_REVIEWS: DoctorReview[] = [
  {
    id: 'rev_1',
    doctorId: 'doc_youssef',
    patientName: 'طارق محمود',
    rating: 5,
    comment: 'دكتور ممتاز ومستمع جيد جداً، شرح خطة العلاج بوضوح والانتظار كان أقل من 10 دقائق.',
    date: '2026-12-18',
  },
  {
    id: 'rev_2',
    doctorId: 'doc_youssef',
    patientName: 'ندى سامي',
    rating: 5,
    comment: 'العيادة منظمة جداً والدكتور دقيق في التشخيص والمتابعة.',
    date: '2026-12-09',
  },
  {
    id: 'rev_3',
    doctorId: 'doc_layla',
    patientName: 'هالة إبراهيم',
    rating: 5,
    comment: 'أسلوب د. ليلى مع الأطفال مريح للغاية ولم أشعر بالتوتر أبداً أثناء الفحص.',
    date: '2026-12-20',
  },
  {
    id: 'rev_4',
    doctorId: 'doc_sinar',
    patientName: 'مصطفى عادل',
    rating: 5,
    comment: 'تجربة علاج أسنان بدون ألم وبشرح تفصيلي قبل كل خطوة.',
    date: '2026-12-14',
  },
  {
    id: 'rev_5',
    doctorId: 'doc_salma',
    patientName: 'رنا خالد',
    rating: 5,
    comment: 'النتائج ظهرت بوضوح خلال أسابيع قليلة مع التزامي بالروتين الطبي.',
    date: '2026-12-12',
  },
  {
    id: 'rev_6',
    doctorId: 'doc_omar',
    patientName: 'عمرو الشاذلي',
    rating: 5,
    comment: 'التشخيص كان دقيقاً وخطة التأهيل ساعدتني أعود للمشي دون ألم.',
    date: '2026-12-10',
  },
];

export const INITIAL_FAMILY: FamilyMember[] = [
  {
    id: 'fam_1',
    fullName: 'ياسين أحمد',
    relation: 'child',
    age: 6,
    gender: 'male',
  },
];

export function buildInitialAppointments(): Appointment[] {
  const today = new Date();
  const fmt = (offset: number) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + offset);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  };

  return [
    {
      id: 'apt_seed_1',
      bookingCode: 'MB-4821',
      doctorId: 'doc_youssef',
      branchId: 'br_zamalek',
      userId: 'demo_patient',
      patientName: 'أحمد حسن',
      patientPhone: '01012345678',
      patientEmail: 'ahmed@medibook.local',
      visitType: 'in_person',
      date: fmt(2),
      timeSlot: '16:30',
      fee: 650,
      paymentMethod: 'online_card',
      paymentStatus: 'paid',
      status: 'confirmed',
      notes: 'متابعة ضغط الدم الدورية',
      createdAt: '2026-12-27T10:15:00Z',
      updatedAt: '2026-12-27T10:15:00Z',
    },
    {
      id: 'apt_seed_2',
      bookingCode: 'MB-4890',
      doctorId: 'doc_layla',
      branchId: 'br_newcairo',
      userId: 'demo_patient',
      patientName: 'ياسين أحمد',
      patientPhone: '01012345678',
      patientEmail: 'ahmed@medibook.local',
      forFamilyMemberId: 'fam_1',
      forFamilyRelation: 'child',
      visitType: 'online',
      date: fmt(1),
      timeSlot: '10:30',
      fee: 450,
      paymentMethod: 'clinic',
      paymentStatus: 'pay_at_clinic',
      status: 'pending',
      notes: 'استشارة سريعة حول التطعيمات الموسمية',
      createdAt: '2026-12-28T13:40:00Z',
      updatedAt: '2026-12-28T13:40:00Z',
    },
    {
      id: 'apt_seed_3',
      bookingCode: 'MB-4512',
      doctorId: 'doc_salma',
      branchId: 'br_zamalek',
      userId: 'demo_patient',
      patientName: 'أحمد حسن',
      patientPhone: '01012345678',
      patientEmail: 'ahmed@medibook.local',
      visitType: 'in_person',
      date: fmt(-8),
      timeSlot: '18:00',
      fee: 550,
      paymentMethod: 'online_card',
      paymentStatus: 'paid',
      status: 'completed',
      rated: false,
      createdAt: '2026-12-12T09:00:00Z',
      updatedAt: '2026-12-21T19:00:00Z',
    },
    {
      id: 'apt_seed_4',
      bookingCode: 'MB-4407',
      doctorId: 'doc_sinar',
      branchId: 'br_maadi',
      userId: 'demo_patient',
      patientName: 'سارة علي',
      patientPhone: '01198765432',
      patientEmail: 'sara@example.com',
      visitType: 'in_person',
      date: fmt(3),
      timeSlot: '17:00',
      fee: 400,
      paymentMethod: 'clinic',
      paymentStatus: 'pay_at_clinic',
      status: 'pending',
      notes: 'فحص دوري وتنظيف الأسنان',
      createdAt: '2026-12-28T16:10:00Z',
      updatedAt: '2026-12-28T16:10:00Z',
    },
  ];
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not_1',
    type: 'confirmed',
    title: { ar: 'تم تأكيد موعدك الطبي', en: 'Appointment confirmed' },
    message: {
      ar: 'تم تأكيد حجزك رقم MB-4821 مع د. يوسف الرايز في عيادة الزمالك.',
      en: 'Booking MB-4821 with Dr. Youssef Al-Rayez at Zamalek Clinic is confirmed.',
    },
    createdAt: '2026-12-27T10:20:00Z',
    read: false,
    appointmentId: 'apt_seed_1',
    doctorId: 'doc_youssef',
  },
  {
    id: 'not_2',
    type: 'reminder',
    title: { ar: 'تذكير بموعد الاستشارة', en: 'Upcoming consultation reminder' },
    message: {
      ar: 'لديك طلب استشارة إلكترونية مع د. ليلى المنصوري غداً الساعة 10:30.',
      en: 'You have an online consultation request with Dr. Layla Al-Mansoori tomorrow at 10:30.',
    },
    createdAt: '2026-12-28T14:00:00Z',
    read: false,
    appointmentId: 'apt_seed_2',
    doctorId: 'doc_layla',
  },
  {
    id: 'not_3',
    type: 'new_slot',
    title: { ar: 'موعد جديد متاح', en: 'New time slot available' },
    message: {
      ar: 'تم فتح موعد جديد لدى د. سلمى الفاسي في فرع الشيخ زايد يوم الثلاثاء.',
      en: 'Dr. Salma Al-Fassi opened a new Tuesday slot at the Sheikh Zayed branch.',
    },
    createdAt: '2026-12-28T18:30:00Z',
    read: true,
    doctorId: 'doc_salma',
  },
];
