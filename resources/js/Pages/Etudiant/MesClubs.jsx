import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Modal from '@/Components/Modal';
import {
    Award,
    Calendar,
    UserCheck,
    Plus,
    Users,
    Clock,
    X,
    ExternalLink,
    Send,
    LogOut,
    AlertTriangle,
    History,
} from 'lucide-react';

export default function MesClubs({
    mandatCourant = null,
    etudiantProfil = null,
    myMemberships = [],
    pendingApplications = [],
    historiqueAdhesions = [],
    availableClubs = [],
    upcomingActivities = [],
}) {
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [selectedClubId, setSelectedClubId] = useState(availableClubs[0]?.id || '');
    const [filiere, setFiliere] = useState(etudiantProfil?.filiere || '');
    const [niveau, setNiveau] = useState(etudiantProfil?.niveau || '2ème année CI');
    const [clubToLeave, setClubToLeave] = useState(null);

    const handleOpenApplyModal = () => {
        setSelectedClubId(availableClubs[0]?.id || '');
        setFiliere(etudiantProfil?.filiere || '');
        setNiveau(etudiantProfil?.niveau || '2ème année CI');
        setIsApplyModalOpen(true);
    };

    const handleSubmitApplication = (e) => {
        e.preventDefault();
        if (!selectedClubId) return;

        router.post(
            '/etudiant/adhesions',
            {
                club_id: Number(selectedClubId),
                filiere,
                niveau,
            },
            {
                preserveScroll: true,
                onSuccess: () => setIsApplyModalOpen(false),
            }
        );
    };

    const handleConfirmLeaveClub = (e) => {
        e.preventDefault();
        if (!clubToLeave) return;

        router.post(
            `/etudiant/adhesions/${clubToLeave.id}/quitter`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setClubToLeave(null),
            }
        );
    };

    const bureauPrincipal = myMemberships.find((m) => m.isBureau);

    return (
        <AppLayout
            title="Mes Clubs"
            breadcrumbs={[
                { label: 'Espace Étudiant' },
                { label: 'Mes Clubs' },
            ]}
        >
            <Head title="Mes Clubs & Adhésions" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        Mes Clubs & Adhésions {mandatCourant ? `— ${mandatCourant}` : ''}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Gérez vos clubs, consultez vos adhésions et découvrez les prochaines activités.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleOpenApplyModal}
                    style={{ backgroundColor: '#E1A624' }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl hover:opacity-90 text-white text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span>Rejoindre un nouveau club</span>
                </button>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-500">Mes Clubs Actifs</span>
                        <div
                            style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                        >
                            <Award className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">
                        {myMemberships.length} {myMemberships.length > 1 ? 'clubs' : 'club'}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 truncate">
                        {myMemberships.length > 0
                            ? myMemberships.map((m) => m.sigle).join(' • ')
                            : 'Aucune adhésion active'}
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-500">Mon Rôle Principal</span>
                        <div
                            style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                        >
                            <UserCheck className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="text-xl font-bold text-slate-900 truncate">
                        {bureauPrincipal
                            ? bureauPrincipal.role.replace('Bureau - ', '')
                            : myMemberships.length > 0
                            ? 'Membre Actif'
                            : 'Aucun'}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 truncate">
                        {bureauPrincipal
                            ? `Bureau exécutif — ${bureauPrincipal.sigle}`
                            : 'Participation aux activités'}
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-500">Activités à Venir</span>
                        <div
                            style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                        >
                            <Calendar className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">
                        {upcomingActivities.length} événement(s)
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                        Dans vos clubs actuels
                    </p>
                </div>
            </div>

            {/* Grille principale 2 colonnes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Colonne Gauche : Mes Clubs & Candidatures */}
                <div className="space-y-6">
                    <div>
                        <h2 className="text-base font-bold text-slate-900 mb-3">
                            Mes Clubs & Statuts d’Adhésion
                        </h2>

                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                <span className="text-sm font-semibold text-slate-800">
                                    Clubs dont je suis membre
                                </span>
                                <span
                                    style={{ backgroundColor: 'rgba(225, 166, 36, 0.18)', color: '#9c6f0e' }}
                                    className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center"
                                >
                                    {myMemberships.length}
                                </span>
                            </div>

                            {myMemberships.length === 0 ? (
                                <div className="py-8 text-center">
                                    <p className="text-sm text-slate-500">
                                        Vous n’êtes actuellement membre d’aucun club pour ce mandat.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={handleOpenApplyModal}
                                        style={{ color: '#c9921c' }}
                                        className="mt-2 text-xs font-semibold hover:underline cursor-pointer"
                                    >
                                        + Rejoindre un club maintenant
                                    </button>
                                </div>
                            ) : (
                                myMemberships.map((club) => (
                                    <div
                                        key={club.id}
                                        className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 hover:border-slate-300 transition"
                                    >
                                        <div className="flex items-start gap-3.5">
                                            <div className="w-11 h-11 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 font-bold text-base flex items-center justify-center shrink-0">
                                                {club.letter}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-sm font-bold text-slate-900">{club.name}</h3>
                                                <p className="text-xs text-slate-500 mt-0.5">{club.sigle}</p>
                                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                                            club.isBureau
                                                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                                                : 'bg-blue-50 text-blue-700 border-blue-200'
                                                        }`}
                                                    >
                                                        {club.role}
                                                    </span>
                                                    <span className="text-xs text-slate-400">{club.since}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                                            <div className="flex items-center gap-1.5 text-slate-500">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{club.membersCount} membre(s)</span>
                                                <span>•</span>
                                                <span>Parrain : {club.sponsor}</span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/clubs/${club.clubId}`}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 font-medium transition"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                    <span>Fiche Club</span>
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => setClubToLeave(club)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 font-medium transition cursor-pointer"
                                                >
                                                    <LogOut className="w-3 h-3" />
                                                    <span>Quitter</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {pendingApplications.length > 0 && (
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-900 mb-3">
                                Mes candidatures en cours ({pendingApplications.length})
                            </h3>
                            <div className="space-y-2.5">
                                {pendingApplications.map((app) => (
                                    <div
                                        key={app.id}
                                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">{app.clubName}</p>
                                            <p className="text-xs text-slate-500">
                                                {app.sigle} • Envoyée le {app.dateDemande}
                                            </p>
                                        </div>
                                        <span
                                            style={{
                                                backgroundColor: 'rgba(225, 166, 36, 0.15)',
                                                color: '#9c6f0e',
                                                borderColor: 'rgba(225, 166, 36, 0.4)',
                                            }}
                                            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border shrink-0"
                                        >
                                            {app.statut}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {historiqueAdhesions.length > 0 && (
                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <div className="flex items-center gap-2 mb-3">
                                <History className="w-4 h-4 text-slate-500" />
                                <h3 className="text-sm font-bold text-slate-900">
                                    Historique des adhésions ({historiqueAdhesions.length})
                                </h3>
                            </div>
                            <div className="space-y-2">
                                {historiqueAdhesions.map((h) => (
                                    <div
                                        key={h.id}
                                        className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-800">{h.clubName}</p>
                                            <p className="text-slate-400">
                                                Mandat {h.mandat} • {h.dateDemande}
                                            </p>
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-medium">
                                            {h.statut}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Colonne Droite : Prochaines Activités de mes Clubs */}
                <div>
                    <h2 className="text-base font-bold text-slate-900 mb-3">
                        Prochaines Activités de mes Clubs
                    </h2>

                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                            <span className="text-sm font-semibold text-slate-800">Prochaines Activités</span>
                            <Link
                                href="/calendrier"
                                style={{ color: '#c9921c' }}
                                className="text-xs font-semibold hover:underline"
                            >
                                Tout voir
                            </Link>
                        </div>

                        {upcomingActivities.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                                Aucune activité planifiée prochainement dans vos clubs.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {upcomingActivities.map((act) => (
                                    <div key={act.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                                        <div className="w-12 rounded-xl border border-slate-200 overflow-hidden text-center shrink-0 bg-white">
                                            <div
                                                style={{ backgroundColor: '#E1A624' }}
                                                className="text-white text-[10px] font-bold py-0.5 tracking-wider"
                                            >
                                                {act.month}
                                            </div>
                                            <div className="py-1.5">
                                                <span className="block text-base font-bold text-slate-900 leading-none">
                                                    {act.day}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <Link
                                                href={`/activites/${act.id}`}
                                                className="text-sm font-bold text-slate-900 hover:text-blue-600 transition block"
                                            >
                                                {act.title}
                                            </Link>
                                            <p className="text-xs font-medium text-slate-500 mt-0.5">{act.club}</p>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                    {act.time}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MODALE : QUITTER UN CLUB */}
            <Modal show={Boolean(clubToLeave)} onClose={() => setClubToLeave(null)} maxWidth="md">
                <div className="p-6">
                    <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-base font-bold text-slate-900">
                                Quitter {clubToLeave?.name} ?
                            </h2>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                Votre adhésion passera au statut expiré et sera conservée dans l’historique.
                                {clubToLeave?.isBureau && (
                                    <span className="block mt-1 font-semibold text-amber-700">
                                        Attention : votre poste au sein du bureau ({clubToLeave.role}) sera également clôturé.
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleConfirmLeaveClub} className="mt-5 flex justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={() => setClubToLeave(null)}
                            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Confirmer mon départ</span>
                        </button>
                    </form>
                </div>
            </Modal>

            {/* MODALE : POSTULER À UN NOUVEAU CLUB */}
            <Modal show={isApplyModalOpen} onClose={() => setIsApplyModalOpen(false)} maxWidth="lg">
                <div className="p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Rejoindre un nouveau club</h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Votre demande sera transmise au bureau exécutif du club sélectionné.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsApplyModalOpen(false)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {availableClubs.length === 0 ? (
                        <div className="py-8 text-center text-sm text-slate-500">
                            Vous êtes déjà membre ou candidat pour tous les clubs actifs disponibles.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmitApplication} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Club souhaité
                                </label>
                                <select
                                    value={selectedClubId}
                                    onChange={(e) => setSelectedClubId(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                                    required
                                >
                                    {availableClubs.map((club) => (
                                        <option key={club.id} value={club.id}>
                                            {club.name} ({club.sigle}) — {club.membersCount} membre(s)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Filière
                                    </label>
                                    <input
                                        type="text"
                                        value={filiere}
                                        onChange={(e) => setFiliere(e.target.value)}
                                        placeholder="Ex: GLSID, II-BDCC, GIL..."
                                        required
                                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Niveau
                                    </label>
                                    <input
                                        type="text"
                                        value={niveau}
                                        onChange={(e) => setNiveau(e.target.value)}
                                        placeholder="Ex: 2ème année CI"
                                        required
                                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsApplyModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition cursor-pointer"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl hover:opacity-90 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                                >
                                    <Send className="w-4 h-4" />
                                    <span>Envoyer ma candidature</span>
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </Modal>
        </AppLayout>
    );
}
