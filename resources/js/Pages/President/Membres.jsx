import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Modal from '@/Components/Modal';
import {
    UserCheck,
    UserX,
    Users,
    Shield,
    UserMinus,
    RotateCcw,
    AlertTriangle,
    Plus,
    History,
    Edit3,
} from 'lucide-react';

export default function Membres({
    club = null,
    clubsDisponibles = [],
    mandatCourant = null,
    candidatures = [],
    membresActifs = [],
    membresInactifs = [],
    postes = [],
    etudiantsDisponibles = [],
    historiqueMandats = [],
}) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role?.code === 'ADMIN';

    const [onglet, setOnglet] = useState('membres'); // 'membres' | 'historique'
    const [membreToDeactivate, setMembreToDeactivate] = useState(null);
    const [etudiantAjouteId, setEtudiantAjouteId] = useState(etudiantsDisponibles[0]?.id || '');

    const [editClubOpen, setEditClubOpen] = useState(false);
    const [clubNom, setClubNom] = useState(club?.nom || '');
    const [clubEmail, setClubEmail] = useState(club?.email_contact || '');
    const [clubDescription, setClubDescription] = useState(club?.description || '');

    const changerClubAdmin = (newId) => {
        router.get('/president/membres', { club_id: newId }, { preserveScroll: true });
    };

    const traiterCandidature = (adhesionId, decision) => {
        router.post(
            `/president/adhesions/${adhesionId}/decider`,
            { decision },
            { preserveScroll: true }
        );
    };

    const changerPoste = (etudiantId, posteId) => {
        if (!club) return;
        router.post(
            `/president/membres/${etudiantId}/poste`,
            {
                club_id: club.id,
                poste_id: posteId ? Number(posteId) : null,
            },
            { preserveScroll: true }
        );
    };

    const confirmerDesactivation = (e) => {
        e.preventDefault();
        if (!membreToDeactivate) return;

        router.post(
            `/president/adhesions/${membreToDeactivate.id}/statut`,
            { statut: 'EXPIREE' },
            {
                preserveScroll: true,
                onSuccess: () => setMembreToDeactivate(null),
            }
        );
    };

    const reactiverMembre = (adhesionId) => {
        router.post(
            `/president/adhesions/${adhesionId}/statut`,
            { statut: 'VALIDEE' },
            { preserveScroll: true }
        );
    };

    const ajouterMembreDirect = (e) => {
        e.preventDefault();
        if (!club || !etudiantAjouteId) return;

        router.post(
            '/president/membres/ajouter',
            {
                club_id: club.id,
                etudiant_id: Number(etudiantAjouteId),
            },
            { preserveScroll: true }
        );
    };

    const ouvrirEditionClub = () => {
        setClubNom(club?.nom || '');
        setClubEmail(club?.email_contact || '');
        setClubDescription(club?.description || '');
        setEditClubOpen(true);
    };

    const sauvegarderClub = (e) => {
        e.preventDefault();
        if (!club) return;

        router.patch(
            `/president/club/${club.id}`,
            {
                nom: clubNom,
                email_contact: clubEmail,
                description: clubDescription,
            },
            {
                preserveScroll: true,
                onSuccess: () => setEditClubOpen(false),
            }
        );
    };

    if (!club) {
        return (
            <AppLayout
                title="Membres & Bureau"
                breadcrumbs={[
                    { label: 'Espace Président', href: '/president/dashboard' },
                    { label: 'Membres & Bureau' },
                ]}
            >
                <Head title="Membres & Bureau du Club" />
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                    Votre compte n’est actuellement rattaché au bureau d’aucun club pour le mandat courant.
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout
            title="Membres & Bureau"
            breadcrumbs={[
                { label: 'Espace Président', href: '/president/dashboard' },
                { label: 'Membres & Bureau' },
            ]}
        >
            <Head title={`Membres & Bureau — ${club.sigle}`} />

            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Membres & Bureau — {club.nom} ({club.sigle})
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Mandat {mandatCourant || '—'} • Parrain : {club.parrain || 'Non assigné'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {isAdmin && clubsDisponibles.length > 1 && (
                        <select
                            value={club.id}
                            onChange={(e) => changerClubAdmin(e.target.value)}
                            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                        >
                            {clubsDisponibles.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.sigle} — {c.nom}
                                </option>
                            ))}
                        </select>
                    )}

                    <button
                        type="button"
                        onClick={ouvrirEditionClub}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Modifier la fiche du club</span>
                    </button>
                </div>
            </div>

            {/* Onglets : Gestion courante / Historique des mandats */}
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 mb-6">
                <button
                    type="button"
                    onClick={() => setOnglet('membres')}
                    style={onglet === 'membres' ? { backgroundColor: '#1E293B', color: '#FFFFFF' } : {}}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        onglet !== 'membres' ? 'text-slate-600 hover:text-slate-900' : ''
                    }`}
                >
                    Effectif & Candidatures ({membresActifs.length})
                </button>
                <button
                    type="button"
                    onClick={() => setOnglet('historique')}
                    style={onglet === 'historique' ? { backgroundColor: '#1E293B', color: '#FFFFFF' } : {}}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        onglet !== 'historique' ? 'text-slate-600 hover:text-slate-900' : ''
                    }`}
                >
                    Historique des Bureaux & Mandats ({historiqueMandats.length})
                </button>
            </div>

            {onglet === 'membres' && (
                <>
                    {/* Bloc 1 : Nouvelles candidatures */}
                    <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-slate-900">
                                Demandes d’adhésion en attente ({candidatures.length})
                            </h2>
                            <span
                                style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#9c6f0e' }}
                                className="px-3 py-1 rounded-full text-xs font-semibold"
                            >
                                Mandat {mandatCourant || '—'}
                            </span>
                        </div>

                        {candidatures.length === 0 ? (
                            <p className="text-sm text-slate-500 py-4 text-center">
                                Aucune nouvelle demande d’adhésion en attente.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {candidatures.map((c) => (
                                    <div
                                        key={c.id}
                                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                    >
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-bold text-slate-900">{c.nom}</span>
                                                <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                                                    {c.filiere}
                                                </span>
                                                <span className="text-xs text-slate-400">• Demandée le {c.date}</span>
                                            </div>
                                            {c.email && <p className="text-xs text-slate-500 mt-1">{c.email}</p>}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => traiterCandidature(c.id, 'REFUSEE')}
                                                className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium flex items-center gap-1 hover:bg-rose-100 cursor-pointer"
                                            >
                                                <UserX className="w-3.5 h-3.5" /> Refuser
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => traiterCandidature(c.id, 'VALIDEE')}
                                                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 hover:bg-emerald-700 cursor-pointer"
                                            >
                                                <UserCheck className="w-3.5 h-3.5" /> Accepter
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Ajout direct d'un étudiant existant */}
                    {etudiantsDisponibles.length > 0 && (
                        <form
                            onSubmit={ajouterMembreDirect}
                            className="bg-white rounded-xl border border-slate-200 p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-3"
                        >
                            <div className="flex-1">
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Ajouter directement un étudiant au club
                                </label>
                                <select
                                    value={etudiantAjouteId}
                                    onChange={(e) => setEtudiantAjouteId(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                                >
                                    {etudiantsDisponibles.map((et) => (
                                        <option key={et.id} value={et.id}>
                                            {et.nom}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="submit"
                                style={{ backgroundColor: '#E1A624' }}
                                className="sm:mt-5 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Ajouter au club</span>
                            </button>
                        </form>
                    )}

                    {/* Bloc 2 : Liste des membres actifs et attribution des postes */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-blue-600" />
                                <h2 className="text-base font-bold text-slate-900">
                                    Effectif actif du club ({membresActifs.length} membre(s))
                                </h2>
                            </div>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                <Shield className="w-3.5 h-3.5" /> Attribuez un poste du bureau ou gérez l’adhésion
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                        <th className="py-3 px-5">Étudiant</th>
                                        <th className="py-3 px-5">Filière</th>
                                        <th className="py-3 px-5">Statut</th>
                                        <th className="py-3 px-5">Poste / Fonction Bureau</th>
                                        <th className="py-3 px-5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {membresActifs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                                                Aucun membre actif pour ce mandat.
                                            </td>
                                        </tr>
                                    ) : (
                                        membresActifs.map((m) => (
                                            <tr key={m.id} className="hover:bg-slate-50/80">
                                                <td className="py-3.5 px-5">
                                                    <p className="font-medium text-slate-900">{m.nom}</p>
                                                    <p className="text-xs text-slate-400">{m.email}</p>
                                                </td>
                                                <td className="py-3.5 px-5 text-slate-600 text-xs">{m.filiere}</td>
                                                <td className="py-3.5 px-5">
                                                    {m.poste_id ? (
                                                        <span
                                                            style={{
                                                                backgroundColor: 'rgba(225, 166, 36, 0.15)',
                                                                color: '#9c6f0e',
                                                            }}
                                                            className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                                        >
                                                            Bureau Exécutif
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                            Membre Actif
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-5">
                                                    <select
                                                        value={m.poste_id || ''}
                                                        onChange={(e) => changerPoste(m.etudiant_id, e.target.value)}
                                                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:border-blue-500"
                                                    >
                                                        <option value="">Membre simple</option>
                                                        {postes.map((p) => (
                                                            <option key={p.id} value={p.id}>
                                                                {p.libelle}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="py-3.5 px-5 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => setMembreToDeactivate(m)}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-xs font-medium transition cursor-pointer"
                                                    >
                                                        <UserMinus className="w-3.5 h-3.5" />
                                                        <span>Rendre inactif</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Bloc 3 : Membres inactifs */}
                    {membresInactifs.length > 0 && (
                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                            <div className="p-5 border-b border-slate-200 bg-slate-50/60">
                                <h2 className="text-sm font-bold text-slate-800">
                                    Membres inactifs / Historique du mandat ({membresInactifs.length})
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Conservés dans l’historique : ces étudiants peuvent être réintégrés à tout moment.
                                </p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                                            <th className="py-2.5 px-5">Étudiant</th>
                                            <th className="py-2.5 px-5">Filière</th>
                                            <th className="py-2.5 px-5">Statut</th>
                                            <th className="py-2.5 px-5">Date</th>
                                            <th className="py-2.5 px-5 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {membresInactifs.map((m) => (
                                            <tr key={m.id} className="bg-slate-50/40 text-slate-500">
                                                <td className="py-3 px-5 font-medium text-slate-700">{m.nom}</td>
                                                <td className="py-3 px-5 text-xs">{m.filiere}</td>
                                                <td className="py-3 px-5">
                                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200/80 text-slate-600">
                                                        {m.statut}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-5 text-xs">{m.dateSortie}</td>
                                                <td className="py-3 px-5 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => reactiverMembre(m.id)}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium transition cursor-pointer"
                                                    >
                                                        <RotateCcw className="w-3 h-3" />
                                                        <span>Réintégrer</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* ONGLET 2 : HISTORIQUE DES BUREAUX & MANDATS */}
            {onglet === 'historique' && (
                <div className="space-y-4">
                    {historiqueMandats.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                            Aucun historique de bureau enregistré pour ce club.
                        </div>
                    ) : (
                        historiqueMandats.map((bloc) => (
                            <div key={bloc.mandat} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
                                    <div className="flex items-center gap-2">
                                        <History className="w-4 h-4 text-amber-600" />
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Mandat {bloc.mandat}
                                        </h3>
                                    </div>
                                    {bloc.est_courant ? (
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                            Mandat courant
                                        </span>
                                    ) : (
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-600">
                                            Mandat archivé
                                        </span>
                                    )}
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500">
                                                <th className="py-2.5 px-5">Membre</th>
                                                <th className="py-2.5 px-5">Fonction</th>
                                                <th className="py-2.5 px-5">Filière</th>
                                                <th className="py-2.5 px-5">Période</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {bloc.membres.map((m) => (
                                                <tr key={m.id}>
                                                    <td className="py-3 px-5 font-semibold text-slate-900">{m.nom}</td>
                                                    <td className="py-3 px-5">
                                                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">
                                                            {m.poste}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-5 text-slate-600">{m.filiere}</td>
                                                    <td className="py-3 px-5 text-slate-500">
                                                        {m.date_debut} → {m.date_fin}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* MODALE : RENDRE UN MEMBRE INACTIF */}
            <Modal show={Boolean(membreToDeactivate)} onClose={() => setMembreToDeactivate(null)} maxWidth="md">
                <div className="p-6">
                    <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Rendre {membreToDeactivate?.nom} inactif(ve) ?
                            </h2>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                Son adhésion passera au statut expiré (conservée dans l’historique) et son éventuel poste au bureau sera clôturé.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={confirmerDesactivation} className="mt-5 flex justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={() => setMembreToDeactivate(null)}
                            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                        >
                            <UserMinus className="w-3.5 h-3.5" />
                            <span>Confirmer le retrait</span>
                        </button>
                    </form>
                </div>
            </Modal>

            {/* MODALE : MODIFIER LES INFOS DU CLUB */}
            <Modal show={editClubOpen} onClose={() => setEditClubOpen(false)} maxWidth="lg">
                <form onSubmit={sauvegarderClub} className="p-6 space-y-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        Modifier les informations du club ({club.sigle})
                    </h2>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Nom du club</label>
                        <input
                            type="text"
                            value={clubNom}
                            onChange={(e) => setClubNom(e.target.value)}
                            required
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Email de contact</label>
                        <input
                            type="email"
                            value={clubEmail}
                            onChange={(e) => setClubEmail(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                        <textarea
                            rows={3}
                            value={clubDescription}
                            onChange={(e) => setClubDescription(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setEditClubOpen(false)}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            style={{ backgroundColor: '#E1A624' }}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                        >
                            Enregistrer
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
