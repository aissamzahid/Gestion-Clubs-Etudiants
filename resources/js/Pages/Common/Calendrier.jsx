import React, { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import frLocale from '@fullcalendar/core/locales/fr';
import AppLayout from '@/Layouts/AppLayout';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { activites, clubs } from '@/data/mock';

const COULEURS = {
    approuvee: '#16a34a',
    planifiee: '#E1A624',
    reportee: '#ea580c',
};

const LEGENDE = [
    { statut: 'approuvee', label: 'Approuvée (Officielle)' },
    { statut: 'planifiee', label: 'Planifiée' },
    { statut: 'reportee', label: 'Reportée' },
];

export default function Calendrier() {
    const [clubId, setClubId] = useState('tous');

    const events = useMemo(
        () =>
            activites
                .filter(
                    (a) =>
                        COULEURS[a.statut] &&
                        (clubId === 'tous' || a.clubId === Number(clubId))
                )
                .map((a) => ({
                    id: String(a.id),
                    title: a.titre,
                    start: a.debut,
                    end: a.fin,
                    backgroundColor: COULEURS[a.statut],
                    borderColor: COULEURS[a.statut],
                })),
        [clubId]
    );

    const approuveesCount = events.filter((e) => e.backgroundColor === COULEURS.approuvee).length;
    const planifieesCount = events.filter((e) => e.backgroundColor === COULEURS.planifiee).length;

    return (
        <AppLayout
            title="Calendrier Global"
            breadcrumbs={[
                { label: 'Navigation Générale' },
                { label: 'Calendrier Global' },
            ]}
        >
            <Head title="Calendrier Global — ENSET" />

            {/* Styles personnalisés pour harmoniser les boutons FullCalendar avec la charte ENSET */}
            <style>{`
                .enset-calendar .fc .fc-button-primary {
                    background-color: #1E293B;
                    border-color: #1E293B;
                    font-size: 0.75rem;
                    font-weight: 600;
                    border-radius: 0.6rem;
                    padding: 0.45rem 0.85rem;
                    text-transform: capitalize;
                }
                .enset-calendar .fc .fc-button-primary:hover {
                    background-color: #E1A624;
                    border-color: #E1A624;
                }
                .enset-calendar .fc .fc-button-primary:not(:disabled).fc-button-active {
                    background-color: #E1A624;
                    border-color: #E1A624;
                }
                .enset-calendar .fc .fc-toolbar-title {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #0F172A;
                    text-transform: capitalize;
                }
                .enset-calendar .fc-theme-standard td,
                .enset-calendar .fc-theme-standard th {
                    border-color: #E2E8F0;
                }
                .enset-calendar .fc .fc-col-header-cell-cushion {
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: #475569;
                    padding: 0.5rem 0;
                    text-transform: capitalize;
                }
                .enset-calendar .fc .fc-daygrid-event {
                    border-radius: 0.4rem;
                    padding: 2px 5px;
                    font-size: 0.72rem;
                    font-weight: 500;
                    cursor: pointer;
                }
            `}</style>

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Calendrier Global des Activités ENSET
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Visualisez le planning mensuel et hebdomadaire des activités parauniversitaires de tous les clubs.
                </p>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Activités affichées</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{events.length}</p>
                    </div>
                    <div
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                    >
                        <Calendar className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Activités approuvées</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{approuveesCount}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Activités planifiées</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{planifieesCount}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Clock className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Conteneur FullCalendar */}
            <div className="enset-calendar rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    {/* Légende des statuts */}
                    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                        {LEGENDE.map((l) => (
                            <span key={l.statut} className="flex items-center gap-1.5 font-medium">
                                <span
                                    className="inline-block h-2.5 w-2.5 rounded-sm"
                                    style={{ backgroundColor: COULEURS[l.statut] }}
                                />
                                {l.label}
                            </span>
                        ))}
                    </div>

                    {/* Filtre par club */}
                    <select
                        value={clubId}
                        onChange={(e) => setClubId(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
                    >
                        <option value="tous">Tous les clubs ({clubs.length})</option>
                        {clubs.map((club) => (
                            <option key={club.id} value={club.id}>
                                {club.nom}
                            </option>
                        ))}
                    </select>
                </div>

                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                    initialView="dayGridMonth"
                    initialDate="2027-02-01"
                    locale={frLocale}
                    firstDay={1}
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,listMonth',
                    }}
                    buttonText={{
                        today: "Aujourd'hui",
                        month: 'Mois',
                        week: 'Semaine',
                        list: 'Liste',
                    }}
                    events={events}
                    eventDisplay="block"
                    eventTextColor="#ffffff"
                    height="auto"
                    eventClick={(info) => router.visit(`/activites/${info.event.id}`)}
                />
            </div>
        </AppLayout>
    );
}