import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, CalendarCheck, Users, Award } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { activites, clubs } from '@/data/mock';
import { formatDate, initiales } from '@/utils';

const STATUTS_BADGES = {
    approuvee: { label: 'Approuvée', classes: 'bg-emerald-50 text-emerald-700' },
    autorisee: { label: 'Autorisée', classes: 'bg-emerald-50 text-emerald-700' },
    planifiee: { label: 'Planifiée', classes: 'bg-amber-100 text-amber-800' },
    en_attente: { label: 'En attente', classes: 'bg-amber-100 text-amber-800' },
    reportee: { label: 'Reportée', classes: 'bg-orange-50 text-orange-700' },
    refusee: { label: 'Refusée', classes: 'bg-rose-50 text-rose-700' },
    realisee: { label: 'Réalisée', classes: 'bg-blue-50 text-blue-700' },
};

export default function FicheClub({ id }) {
    const club = clubs.find((c) => c.id === Number(id));

    if (!club) {
        return (
            <AppLayout
                title="Club introuvable"
                breadcrumbs={[
                    { label: 'Clubs & Trombinoscopes', href: '/clubs' },
                    { label: 'Introuvable' },
                ]}
            >
                <Head title="Club introuvable — ENSET" />
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
                    <p className="text-sm text-slate-500">Ce club n’existe pas ou a été archivé.</p>
                    <Link
                        href="/clubs"
                        style={{ color: '#E1A624' }}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Retour à l’annuaire
                    </Link>
                </div>
            </AppLayout>
        );
    }

    const activitesClub = activites
        .filter((a) => a.clubId === club.id)
        .sort((a, b) => new Date(b.debut) - new Date(a.debut));

    return (
        <AppLayout
            title={club.nom}
            breadcrumbs={[
                { label: 'Clubs & Trombinoscopes', href: '/clubs' },
                { label: club.nom },
            ]}
        >
            <Head title={`${club.nom} — ENSET`} />

            <Link
                href="/clubs"
                className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Retour à l’annuaire</span>
            </Link>

            {/* En-tête du club (Charte ENSET #1E293B) */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div
                    style={{ backgroundColor: '#1E293B' }}
                    className="flex flex-wrap items-center gap-4 px-6 py-5"
                >
                    <div
                        style={{ color: '#1E293B' }}
                        className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-2xl font-bold shrink-0"
                    >
                        {club.nom.replace('Club ', '').charAt(0)}
                    </div>
                    <div className="flex-1">
                        <h2 className="text-xl font-bold text-white">{club.nom}</h2>
                        <p className="mt-0.5 text-xs text-slate-300">
                            {club.categorie} · Mandat 2026/2027 · Parrain : {club.parrain}
                        </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Club actif
                    </span>
                </div>

                <p className="px-6 pt-4 text-sm text-slate-600 leading-relaxed">
                    {club.description}
                </p>

                {/* 3 Cartes KPI réparées */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-500">Membres actifs</p>
                            <p className="text-xl font-bold text-slate-900 mt-0.5">
                                {club.membres ?? club.bureau?.length ?? 25}
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-500">Activités réalisées</p>
                            <p className="text-xl font-bold text-slate-900 mt-0.5">
                                {club.activitesRealisees ?? activitesClub.length}
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <CalendarCheck className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-500">Année de création</p>
                            <p className="text-xl font-bold text-slate-900 mt-0.5">
                                {club.creation ?? '2019'}
                            </p>
                        </div>
                        <div
                            style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                        >
                            <Calendar className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Grille 2 colonnes : Bureau actuel & Activités */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Bureau actuel */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <Award className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Bureau actuel ({club.bureau?.length || 0})
                        </h3>
                    </div>

                    <div className="space-y-3.5">
                        {club.bureau.map((membre) => (
                            <div key={membre.nom} className="flex items-center gap-3">
                                <div
                                    style={{ backgroundColor: '#1E293B' }}
                                    className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
                                >
                                    {initiales(membre.nom)}
                                </div>
                                <div className="leading-tight">
                                    <p className="text-sm font-semibold text-slate-900">{membre.nom}</p>
                                    <p
                                        style={{ color: '#E1A624' }}
                                        className="text-xs font-medium mt-0.5"
                                    >
                                        {membre.role}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Activités du club */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 pb-3 border-b border-slate-100">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Activités du club ({activitesClub.length})
                        </h3>
                    </div>

                    {activitesClub.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            Aucune activité enregistrée pour ce club.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {activitesClub.map((a) => {
                                const badge = STATUTS_BADGES[a.statut] || {
                                    label: a.statut || 'Programmée',
                                    classes: 'bg-slate-100 text-slate-700',
                                };

                                return (
                                    <Link
                                        key={a.id}
                                        href={`/activites/${a.id}`}
                                        className="flex items-center justify-between gap-3 py-3 px-2 rounded-lg hover:bg-slate-50 transition"
                                    >
                                        <div className="leading-tight">
                                            <p className="text-sm font-semibold text-slate-900">
                                                {a.titre}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {formatDate(a.debut)}
                                            </p>
                                        </div>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${badge.classes}`}
                                        >
                                            {badge.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}