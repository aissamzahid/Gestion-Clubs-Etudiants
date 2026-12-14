import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Calendar, CalendarCheck, Users, Award, History, Mail, UserPlus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { formatDate, initiales } from '@/utils';

const STATUTS_CLUB = {
    ACTIF: { label: 'Club actif', classes: 'bg-emerald-50 text-emerald-700' },
    INACTIF: { label: 'Club inactif', classes: 'bg-slate-200 text-slate-700' },
    SUSPENDU: { label: 'Club suspendu', classes: 'bg-rose-50 text-rose-700' },
};

const STATUTS_ACTIVITES = {
    VALIDEE_DEFINITIVE: { label: 'Validée', classes: 'bg-emerald-50 text-emerald-700' },
    REALISEE: { label: 'Réalisée', classes: 'bg-blue-50 text-blue-700' },
    ARCHIVEE: { label: 'Archivée', classes: 'bg-slate-100 text-slate-700' },
    REFUSEE: { label: 'Refusée', classes: 'bg-rose-50 text-rose-700' },
    ANNULEE: { label: 'Annulée', classes: 'bg-slate-100 text-slate-600' },
};

export default function FicheClub({ club = null }) {
    const { auth } = usePage().props;
    const roleCode = auth?.user?.role?.code;
    const peutPostuler = ['ETUDIANT', 'BUREAU_CLUB', 'MEMBRE_ADE'].includes(roleCode);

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
                    <p className="text-sm text-slate-500">Ce club n’existe pas ou n’a pas encore été créé.</p>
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

    const statutClub = STATUTS_CLUB[club.statut] || STATUTS_CLUB.ACTIF;
    const bureau = club.bureau || [];
    const membres = club.membres || [];
    const historiqueMandats = club.historique_mandats || [];
    const activitesClub = club.activites || [];

    const postulerAuClub = () => {
        router.post('/etudiant/adhesions', { club_id: club.id }, { preserveScroll: true });
    };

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

            {/* En-tête du club */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div
                    style={{ backgroundColor: '#1E293B' }}
                    className="flex flex-wrap items-center gap-4 px-6 py-5"
                >
                    <div
                        style={{ color: '#1E293B' }}
                        className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-lg font-bold shrink-0"
                    >
                        {(club.sigle || club.nom).substring(0, 3)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-bold text-white">{club.nom}</h2>
                        <p className="mt-0.5 text-xs text-slate-300">
                            {club.sigle} · Mandat {club.mandat} · {club.parrain}
                        </p>
                        {club.email_contact && (
                            <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-300">
                                <Mail className="w-3.5 h-3.5" />
                                <span>{club.email_contact}</span>
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statutClub.classes}`}>
                            {statutClub.label}
                        </span>
                        {peutPostuler && club.statut === 'ACTIF' && !club.mon_adhesion && (
                            <button
                                type="button"
                                onClick={postulerAuClub}
                                style={{ backgroundColor: '#E1A624' }}
                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                            >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Demander l’adhésion</span>
                            </button>
                        )}
                        {club.mon_adhesion === 'EN_ATTENTE' && (
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                                Candidature en attente
                            </span>
                        )}
                        {club.mon_adhesion === 'VALIDEE' && (
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                Déjà membre
                            </span>
                        )}
                    </div>
                </div>

                <p className="px-6 pt-4 text-sm text-slate-600 leading-relaxed">
                    {club.description || 'Aucune description renseignée pour ce club.'}
                </p>

                {/* 3 Cartes KPI */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-500">Membres actifs</p>
                            <p className="text-xl font-bold text-slate-900 mt-0.5">{club.membres_count}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-500">Activités réalisées</p>
                            <p className="text-xl font-bold text-slate-900 mt-0.5">{club.activites_realisees}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <CalendarCheck className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-slate-500">Année de création</p>
                            <p className="text-xl font-bold text-slate-900 mt-0.5">{club.creation}</p>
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
                            Bureau actuel ({bureau.length})
                        </h3>
                    </div>

                    {bureau.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            Aucun membre de bureau renseigné pour ce mandat.
                        </p>
                    ) : (
                        <div className="space-y-3.5">
                            {bureau.map((membre) => (
                                <div key={membre.id} className="flex items-center gap-3">
                                    <div
                                        style={{ backgroundColor: '#1E293B' }}
                                        className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
                                    >
                                        {initiales(membre.nom)}
                                    </div>
                                    <div className="leading-tight">
                                        <p className="text-sm font-semibold text-slate-900">{membre.nom}</p>
                                        <p style={{ color: '#E1A624' }} className="text-xs font-medium mt-0.5">
                                            {membre.role}
                                        </p>
                                        {membre.filiere && (
                                            <p className="text-[11px] text-slate-400">{membre.filiere}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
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
                                const badge = STATUTS_ACTIVITES[a.statut] || {
                                    label: a.statut || 'En cours',
                                    classes: 'bg-amber-100 text-amber-800',
                                };

                                return (
                                    <Link
                                        key={a.id}
                                        href={`/activites/${a.id}`}
                                        className="flex items-center justify-between gap-3 py-3 px-2 rounded-lg hover:bg-slate-50 transition"
                                    >
                                        <div className="leading-tight">
                                            <p className="text-sm font-semibold text-slate-900">{a.titre}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{formatDate(a.debut)}</p>
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${badge.classes}`}>
                                            {badge.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Membres actifs & Historique des mandats */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <Users className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Membres adhérents ({membres.length})
                        </h3>
                    </div>

                    {membres.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            Aucun adhérent validé pour le mandat courant.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {membres.map((m) => (
                                <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                                    <div>
                                        <p className="font-semibold text-slate-900">{m.nom}</p>
                                        <p className="text-slate-500">{m.filiere} • {m.niveau}</p>
                                    </div>
                                    <span className="text-slate-400">Depuis {m.date_adhesion}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <History className="w-4 h-4 text-amber-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Historique des Bureaux & Mandats ({historiqueMandats.length})
                        </h3>
                    </div>

                    {historiqueMandats.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            Aucun historique de mandat enregistré.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {historiqueMandats.map((bloc) => (
                                <div key={bloc.mandat} className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-bold text-slate-800">
                                            Mandat {bloc.mandat}
                                        </span>
                                        {bloc.est_courant && (
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                                                Mandat courant
                                            </span>
                                        )}
                                    </div>
                                    <div className="space-y-1.5">
                                        {bloc.membres.map((m) => (
                                            <div key={m.id} className="flex items-center justify-between text-xs">
                                                <span className="font-medium text-slate-800">{m.nom}</span>
                                                <span className="text-slate-500">{m.poste} ({m.periode})</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
