/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppointmentsView } from './components/AppointmentsView';
import { AuthView } from './components/AuthView';
import { BookingFlowView } from './components/BookingFlowView';
import { ClinicDashboardView } from './components/ClinicDashboardView';
import { DoctorDetailsView } from './components/DoctorDetailsView';
import { DoctorsSearchView } from './components/DoctorsSearchView';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { SpecialtiesView } from './components/SpecialtiesView';
import { useMediBookStore } from './store/useMediBookStore';
import { AppView, SpecialtyId } from './types';

export default function App() {
  const store = useMediBookStore();
  const [view, setView] = useState<AppView>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSpecialty, setSearchSpecialty] = useState<SpecialtyId | 'all'>('all');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    store.doctors[0]?.id || ''
  );
  const [bookingDoctorId, setBookingDoctorId] = useState<string | undefined>();
  const [bookingBranchId, setBookingBranchId] = useState<string | undefined>();

  const navigate = (next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDoctor = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    navigate('doctor_details');
  };

  const handleBookDoctor = (doctorId?: string, branchId?: string) => {
    setBookingDoctorId(doctorId);
    setBookingBranchId(branchId);
    navigate('booking');
  };

  const handleSelectSpecialty = (specialtyId: SpecialtyId) => {
    setSearchSpecialty(specialtyId);
    setSearchQuery('');
    navigate('doctors');
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    setSearchSpecialty('all');
    navigate('doctors');
  };

  const activeDoctor =
    store.doctors.find((d) => d.id === selectedDoctorId) || store.doctors[0];

  if (view === 'clinic_dashboard') {
    return (
      <ClinicDashboardView
        language={store.language}
        doctors={store.doctors}
        appointments={store.appointments}
        onToggleLanguage={store.toggleLanguage}
        onExit={() => navigate('home')}
        onUpdateStatus={(id, status) =>
          store.updateAppointmentStatus(id, status, true)
        }
        onToggleDay={store.toggleDoctorDay}
        onAddSlot={store.addDoctorSlot}
        onRemoveSlot={store.removeDoctorSlot}
        onSendNotification={store.pushNotification}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-[#0C2340]">
      <Navbar
        language={store.language}
        activeView={view}
        unreadCount={store.unreadCount}
        isClinicMode={false}
        onNavigate={navigate}
        onToggleLanguage={store.toggleLanguage}
        onQuickBook={() => handleBookDoctor()}
      />

      <main className="flex-1 pb-nav-safe lg:pb-0">
        {view === 'home' && (
          <HomeView
            language={store.language}
            doctors={store.doctors}
            appointments={store.appointments}
            favorites={store.favorites}
            onNavigate={navigate}
            onSearchSubmit={handleSearchSubmit}
            onSelectSpecialty={handleSelectSpecialty}
            onSelectDoctor={handleOpenDoctor}
            onBookDoctor={(id) => handleBookDoctor(id)}
            onToggleFavorite={store.toggleFavorite}
            onOpenClinicDashboard={() => navigate('clinic_dashboard')}
          />
        )}

        {view === 'specialties' && (
          <SpecialtiesView
            language={store.language}
            doctors={store.doctors}
            onSelectSpecialty={handleSelectSpecialty}
          />
        )}

        {view === 'doctors' && (
          <DoctorsSearchView
            key={`${searchQuery}-${searchSpecialty}`}
            language={store.language}
            doctors={store.doctors}
            favorites={store.favorites}
            initialQuery={searchQuery}
            initialSpecialty={searchSpecialty}
            onSelectDoctor={handleOpenDoctor}
            onBookDoctor={(id) => handleBookDoctor(id)}
            onToggleFavorite={store.toggleFavorite}
          />
        )}

        {view === 'doctor_details' && activeDoctor && (
          <DoctorDetailsView
            language={store.language}
            doctor={activeDoctor}
            reviews={store.reviews}
            isFavorite={store.favorites.includes(activeDoctor.id)}
            currentUser={store.currentUser}
            onBack={() => navigate('doctors')}
            onToggleFavorite={store.toggleFavorite}
            onBook={(docId, branchId) => handleBookDoctor(docId, branchId)}
            onAddReview={(payload) => store.addReview(payload)}
          />
        )}

        {view === 'booking' && (
          <BookingFlowView
            key={`${bookingDoctorId || 'any'}-${bookingBranchId || 'any'}`}
            language={store.language}
            doctors={store.doctors}
            appointments={store.appointments}
            familyMembers={store.familyMembers}
            currentUser={store.currentUser}
            initialDoctorId={bookingDoctorId}
            initialBranchId={bookingBranchId}
            onConfirm={store.createAppointment}
            onGoToAppointments={() => navigate('appointments')}
            onGoHome={() => navigate('home')}
          />
        )}

        {view === 'appointments' && (
          <AppointmentsView
            language={store.language}
            appointments={store.appointments}
            doctors={store.doctors}
            onBookNew={() => handleBookDoctor()}
            onCancel={(id) => store.updateAppointmentStatus(id, 'cancelled')}
            onReschedule={store.rescheduleAppointment}
            onAddReview={store.addReview}
          />
        )}

        {view === 'notifications' && (
          <NotificationsView
            language={store.language}
            notifications={store.notifications}
            onMarkRead={store.markNotificationRead}
            onMarkAllRead={store.markAllNotificationsRead}
            onClearAll={store.clearNotifications}
            onOpenAppointment={() => navigate('appointments')}
            onOpenDoctor={handleOpenDoctor}
          />
        )}

        {view === 'auth' && (
          <AuthView
            language={store.language}
            onLogin={store.loginUser}
            onRegister={store.registerUser}
            onDemoPatient={store.loginDemoPatient}
            onOpenClinicDashboard={() => navigate('clinic_dashboard')}
            onSuccess={() => navigate('home')}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            language={store.language}
            currentUser={store.currentUser}
            doctors={store.doctors}
            favorites={store.favorites}
            familyMembers={store.familyMembers}
            onSetLanguage={store.setLanguage}
            onUpdateProfile={store.updateProfile}
            onChangePassword={store.changePassword}
            onAddFamilyMember={store.addFamilyMember}
            onRemoveFamilyMember={store.removeFamilyMember}
            onToggleFavorite={store.toggleFavorite}
            onSelectDoctor={handleOpenDoctor}
            onSubmitSupport={store.submitSupportTicket}
            onOpenClinicDashboard={() => navigate('clinic_dashboard')}
            onLogout={store.logout}
            onLogin={store.loginUser}
            onRegister={store.registerUser}
            onDemoPatient={store.loginDemoPatient}
          />
        )}
      </main>

      <Footer
        language={store.language}
        onNavigate={navigate}
        onOpenClinicDashboard={() => navigate('clinic_dashboard')}
      />
    </div>
  );
}
