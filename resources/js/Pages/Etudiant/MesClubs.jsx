import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Modal from '@/Components/Modal';
import {
    Award,
    Calendar,
    UserCheck,
    Plus,
    Users,
    MapPin,
    Clock,
    CheckCircle2,
    X,
    ExternalLink,
    Send,
    LogOut,
    AlertTriangle
} from 'lucide-react';
import * as mockData from '@/data/mock';

export default function MesClubs() {
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [selectedClubToApply, setSelectedClubToApply] = useState(null);
    const [motivation, setMotivation] = useState('');
    const [filiere, setFiliere] = useState('');
    const [submittedSuccess, setSubmittedSuccess] = useState(false);

    // États pour quitter un club
    const [clubToLeave, setClubToLeave] = useState(null);
    const [leaveReason, setLeaveReason] = useState('');
    const [leaveMessage, setLeaveMessage] = useState('');

    const [pendingApplications, setPendingApplications] = useState([
        {
            id: 'app-1',
            clubId: 2,
            clubName: 'Club IoT',
            category: 'Technique',
            dateDemande: '12 Fév 2027',
            statut: 'En attente de validation bureau',
        },
    ]);

    const [myMemberships, setMyMemberships] = useState([
        {
            id: 1,
            clubId: 1,
            name: 'Club Robotique ENSET',
            category: 'Technique',
            role: 'Bureau - Trésorière',
            isBureau: true,
            since: 'Mandat 2026/2027',
            membersCount: 42,
            sponsor: 'Pr. A. Benmoussa',
            letter: 'R',
            avatarStyle: 'bg-blue-50 text-blue-600 border-blue-200',
        },
        {
            id: 2,
            clubId: 4,
            name: 'Club Sport ENSET',
            category: 'Sportif',
            role: 'Membre Actif',
            isBureau: false,
            since: 'Adhésion validée le 14 Oct 2026',
            membersCount: 55,
            sponsor: 'Pr. K. Tazi',
            letter: 'S',
            avatarStyle: 'bg-rose-50 text-rose-600 border-rose-200',
        },
    ]);

    const upcomingActivities = [
        {
            id: 101,
            month: 'FÉV',
            day: '18',
            title: 'Compétition Inter-Écoles "RoboChallenge 2027"',
            club: 'Club Robotique',
            location: 'Amphithéâtre A & Hall',
            time: '09:00 - 18:00',
            status: 'Validé & Planifié',
            statusStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        },
        {
            id: 102,
            month: 'FÉV',
            day: '22',
            title: 'Tournoi de Futsal Inter-Filières',
            club: 'Club Sport',
            location: 'Terrain de Sport ENSET',
            time: '14:00 - 18:00',
            status: 'En attente logistique',
            statusStyle: 'bg-amber-50 text-amber-800 border-amber-200',
        },
        {
            id: 103,
            month: 'MAR',
            day: '03',
            title: 'Réunion du Bureau Exécutif',
            club: 'Club Robotique',
            location: 'Salle de Réunion ADE',
            time: '17:00 - 18:30',
            status: 'Validé & Planifié',
            statusStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        },
    ];

    const allClubs = Array.isArray(mockData.clubs)
        ? mockData.clubs
        : [
              { id: 1, name: 'Club Robotique', category: 'Technique', membersCount: 42, sponsor: 'Pr. A. Benmoussa' },
              { id: 2, name: 'Club IoT', category: 'Technique', membersCount: 28, sponsor: 'Pr. S. Alaoui' },
              { id: 3, name: 'Club Théâtre', category: 'Culturel', membersCount: 19, sponsor: 'Pr. L. Idrissi' },
              { id: 4, name: 'Club Sport', category: 'Sportif', membersCount: 55, sponsor: 'Pr. K. Tazi' },
              { id: 5, name: 'Club Entrepreneuriat', category: 'Professionnel', membersCount: 33, sponsor: 'Pr. M. Lahlou' },
              { id: 6, name: 'Club Art', category: 'Culturel', membersCount: 24, sponsor: 'Pr. N. Chraibi' },
          ];

    const availableClubs = allClubs.filter(
        (c) =>
            !myMemberships.some((m) => m.clubId === c.id) &&
            !pendingApplications.some((p) => p.clubId === c.id)
    );

    const handleOpenApplyModal = (club = null) => {
        setSelectedClubToApply(club || availableClubs[0] || null);
        setMotivation('');
        setFiliere('');
        setSubmittedSuccess(false);
        setIsApplyModalOpen(true);
    };

    const handleSubmitApplication = (e) => {
        e.preventDefault();
        if (!selectedClubToApply) return;

        const newApp = {
            id: `app-${Date.now()}`,
            clubId: selectedClubToApply.id,
            clubName: selectedClubToApply.name,
            category: selectedClubToApply.category,
            dateDemande: 'Aujourd’hui',
            statut: 'En attente de validation bureau',
        };

        setPendingApplications([newApp, ...pendingApplications]);
        setSubmittedSuccess(true);

        setTimeout(() => {
            setIsApplyModalOpen(false);
            setSubmittedSuccess(false);
        }, 1200);
    };

    const handleConfirmLeaveClub = (e) => {
        e.preventDefault();
        if (!clubToLeave) return;

        setMyMemberships(myMemberships.filter((m) => m.id !== clubToLeave.id));
        setLeaveMessage(`Vous avez quitté le "${clubToLeave.name}". Votre statut membre est désormais inactif.`);
        setClubToLeave(null);
        setLeaveReason('');

        setTimeout(() => {
            setLeaveMessage('');
        }, 4500);
    };

    return (
        <AppLayout
            title="Mes Clubs"
            breadcrumbs={[
                { label: 'Espace Étudiant' },
                { label: 'Mes Clubs' },
            ]}
        >
            <Head title="Mes Clubs & Adhésions" />

            {/* En-tête avec bouton Or Ambré #E1A624 bien visible */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        Mes Clubs & Adhésions
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Gérez vos clubs, consultez vos adhésions et découvrez les prochaines activités.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => handleOpenApplyModal()}
                    style={{ backgroundColor: '#E1A624' }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl hover:opacity-90 text-white text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span>Rejoindre un nouveau club</span>
                </button>
            </div>

            {leaveMessage && (
                <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{leaveMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setLeaveMessage('')}
                        className="text-amber-700 hover:text-amber-950"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* 3 Cartes KPI alignées horizontalement sur 3 colonnes */}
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
                            ? myMemberships.map((m) => m.name.replace(' ENSET', '')).join(' • ')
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
                    <div className="text-2xl font-bold text-slate-900">
                        {myMemberships.some((m) => m.isBureau)
                            ? 'Trésorière'
                            : myMemberships.length > 0
                            ? 'Membre Actif'
                            : 'Aucun'}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                        {myMemberships.some((m) => m.isBureau)
                            ? 'Bureau exécutif — Club Robotique'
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
                        {upcomingActivities.length} événements
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                        Ce mois-ci dans vos clubs
                    </p>
                </div>
            </div>

            {/* Grille principale 2 colonnes côte à côte */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Colonne Gauche : Mes Clubs & Statuts d'Adhésion */}
                <div className="space-y-6">
                    <div>
                        <h2 className="text-base font-bold text-slate-900 mb-3">
                            Mes Clubs & Statuts d'Adhésion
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
                                        Vous n’êtes actuellement membre d’aucun club.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => handleOpenApplyModal()}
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
                                            <div
                                                className={`w-11 h-11 rounded-xl border font-bold text-base flex items-center justify-center shrink-0 ${club.avatarStyle}`}
                                            >
                                                {club.letter}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-sm font-bold text-slate-900">
                                                    {club.name}
                                                </h3>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    {club.category}
                                                </p>
                                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                                    {club.isBureau ? (
                                                        <span
                                                            style={{
                                                                backgroundColor: 'rgba(225, 166, 36, 0.15)',
                                                                color: '#9c6f0e',
                                                                borderColor: 'rgba(225, 166, 36, 0.4)',
                                                            }}
                                                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                                                        >
                                                            {club.role}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                            {club.role}
                                                        </span>
                                                    )}
                                                    <span className="text-xs text-slate-400">
                                                        {club.since}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                                            <div className="flex items-center gap-1.5 text-slate-500">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{club.membersCount} membres</span>
                                                <span>•</span>
                                                <span>Parrain : {club.sponsor}</span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/clubs/${club.clubId}`}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 font-medium transition"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                    <span>Espace Club</span>
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() => setClubToLeave(club)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 font-medium transition cursor-pointer"
                                                >
                                                    <LogOut className="w-3 h-3" />
                                                    <span>Quitter le club</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Candidatures en cours */}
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
                                            <p className="text-sm font-semibold text-slate-800">
                                                {app.clubName}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {app.category} • Envoyée : {app.dateDemande}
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
                </div>

                {/* Colonne Droite : Prochaines Activités de mes Clubs */}
                <div>
                    <h2 className="text-base font-bold text-slate-900 mb-3">
                        Prochaines Activités de mes Clubs
                    </h2>

                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                            <span className="text-sm font-semibold text-slate-800">
                                Prochaines Activités
                            </span>
                            <Link
                                href="/calendrier"
                                style={{ color: '#c9921c' }}
                                className="text-xs font-semibold hover:underline"
                            >
                                Tout voir
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {upcomingActivities.map((act) => (
                                <div
                                    key={act.id}
                                    className="py-4 first:pt-0 last:pb-0 flex items-start gap-4"
                                >
                                    {/* Badge Date avec en-tête #E1A624 */}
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
                                            <span className="block text-[9px] text-slate-400 mt-0.5">
                                                {act.month}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Détails de l'activité */}
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/activites/${act.id}`}
                                            className="text-sm font-bold text-slate-900 hover:text-blue-600 transition block"
                                        >
                                            {act.title}
                                        </Link>
                                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                                            {act.club}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                                {act.location}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                {act.time}
                                            </span>
                                        </div>

                                        <div className="mt-2.5">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${act.statusStyle}`}
                                            >
                                                {act.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODALE : QUITTER UN CLUB */}
            <Modal
                show={Boolean(clubToLeave)}
                onClose={() => setClubToLeave(null)}
                maxWidth="md"
            >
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
                                Vous ne serez plus inscrit dans ce club et votre adhésion passera au statut inactif.
                                {clubToLeave?.isBureau && (
                                    <span className="block mt-1 font-semibold text-amber-700">
                                        Attention : vous occupez actuellement un poste au sein du bureau ({clubToLeave.role}).
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleConfirmLeaveClub} className="mt-4 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Motif du départ (optionnel)
                            </label>
                            <textarea
                                rows={2}
                                value={leaveReason}
                                onChange={(e) => setLeaveReason(e.target.value)}
                                placeholder="Ex: Manque de disponibilité ce semestre, changement d'orientation..."
                                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-400"
                            />
                        </div>

                        <div className="flex justify-end gap-2.5 pt-2">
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
                        </div>
                    </form>
                </div>
            </Modal>

            {/* MODALE : POSTULER À UN NOUVEAU CLUB */}
            <Modal
                show={isApplyModalOpen}
                onClose={() => setIsApplyModalOpen(false)}
                maxWidth="lg"
            >
                <div className="p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Rejoindre un nouveau club
                            </h2>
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

                    {submittedSuccess ? (
                        <div className="py-10 text-center">
                            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                                Candidature envoyée !
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Le bureau du {selectedClubToApply?.name} examinera votre demande prochainement.
                            </p>
                        </div>
                    ) : availableClubs.length === 0 ? (
                        <div className="py-8 text-center text-sm text-slate-500">
                            Vous êtes déjà membre ou candidat pour tous les clubs disponibles.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmitApplication} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Club souhaité
                                </label>
                                <select
                                    value={selectedClubToApply?.id || ''}
                                    onChange={(e) => {
                                        const found = availableClubs.find(
                                            (c) => String(c.id) === e.target.value
                                        );
                                        setSelectedClubToApply(found || null);
                                    }}
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
                                    required
                                >
                                    {availableClubs.map((club) => (
                                        <option key={club.id} value={club.id}>
                                            {club.name} ({club.category})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Filière & Niveau d'études
                                </label>
                                <input
                                    type="text"
                                    value={filiere}
                                    onChange={(e) => setFiliere(e.target.value)}
                                    placeholder="Ex: 2ème année Génie Logiciel (GL)"
                                    required
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Motivations & Compétences
                                </label>
                                <textarea
                                    rows={3}
                                    value={motivation}
                                    onChange={(e) => setMotivation(e.target.value)}
                                    placeholder="Expliquez brièvement pourquoi vous souhaitez intégrer ce club..."
                                    required
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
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