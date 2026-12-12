import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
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
    CheckCircle2
} from 'lucide-react';

export default function Membres() {
    // Nouvelles demandes d'adhésion reçues des étudiants
    const [candidatures, setCandidatures] = useState([
        {
            id: 1,
            nom: 'Sara El Mansouri',
            filiere: '1ère année GL',
            motivation: 'Passionnée par la robotique et la programmation embarquée.',
            date: 'Aujourd’hui',
        },
        {
            id: 2,
            nom: 'Karim Bennani',
            filiere: '2ème année IISE',
            motivation: 'Expérience en conception mécanique SolidWorks et impression 3D.',
            date: 'Hier',
        },
    ]);

    // Membres actifs du club
    const [membres, setMembres] = useState([
        { id: 101, nom: 'Youssef Berrada', filiere: '3ème année GL', poste: 'Président', actif: true },
        { id: 102, nom: 'Imane Chraibi', filiere: '2ème année IISE', poste: 'Vice-Présidente', actif: true },
        { id: 103, nom: 'Salma Ben Lamghar', filiere: '2ème année GL', poste: 'Trésorière', actif: true },
        { id: 104, nom: 'Mehdi El Alami', filiere: '2ème année GE', poste: 'Secrétaire Général', actif: true },
        { id: 105, nom: 'Amina Tazi', filiere: '1ère année GESI', poste: 'Membre', actif: true },
        { id: 106, nom: 'Omar Benjelloun', filiere: '2ème année GM', poste: 'Membre', actif: true },
    ]);

    // Modale de confirmation pour rendre un membre inactif
    const [membreToDeactivate, setMembreToDeactivate] = useState(null);
    const [motifInactivite, setMotifInactivite] = useState('');
    const [notification, setNotification] = useState('');

    const membresActifs = membres.filter((m) => m.actif);
    const membresInactifs = membres.filter((m) => !m.actif);

    const accepterCandidat = (candidat) => {
        setCandidatures(candidatures.filter((c) => c.id !== candidat.id));
        setMembres([
            ...membres,
            {
                id: Date.now(),
                nom: candidat.nom,
                filiere: candidat.filiere,
                poste: 'Membre',
                actif: true,
            },
        ]);
    };

    const refuserCandidat = (id) => {
        setCandidatures(candidatures.filter((c) => c.id !== id));
    };

    const changerPoste = (id, nouveauPoste) => {
        setMembres(
            membres.map((m) => (m.id === id ? { ...m, poste: nouveauPoste } : m))
        );
    };

    const confirmerDesactivation = (e) => {
        e.preventDefault();
        if (!membreToDeactivate) return;

        setMembres(
            membres.map((m) =>
                m.id === membreToDeactivate.id
                    ? {
                          ...m,
                          actif: false,
                          poste: 'Membre',
                          dateSortie: new Date().toLocaleDateString('fr-FR'),
                          motif: motifInactivite || 'Fin d’adhésion',
                      }
                    : m
            )
        );

        setNotification(`${membreToDeactivate.nom} a été passé(e) au statut inactif et n'est plus inscrit(e) dans le club.`);
        setMembreToDeactivate(null);
        setMotifInactivite('');

        setTimeout(() => setNotification(''), 4500);
    };

    const reactiverMembre = (id) => {
        const cible = membres.find((m) => m.id === id);
        setMembres(
            membres.map((m) => (m.id === id ? { ...m, actif: true } : m))
        );
        if (cible) {
            setNotification(`${cible.nom} a été réintégré(e) parmi les membres actifs du club.`);
            setTimeout(() => setNotification(''), 4000);
        }
    };

    return (
        <AppLayout
            title="Membres & Bureau"
            breadcrumbs={[
                { label: 'Espace Président', href: '/president/dashboard' },
                { label: 'Membres & Bureau' },
            ]}
        >
            <Head title="Membres & Bureau du Club" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Gestion des Membres & Bureau Exécutif
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Validez les nouvelles demandes d’adhésion, attribuez les responsabilités et gérez le statut des membres.
                </p>
            </div>

            {notification && (
                <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{notification}</span>
                </div>
            )}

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
                        Recrutement ouvert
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
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-slate-900">
                                            {c.nom}
                                        </span>
                                        <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                                            {c.filiere}
                                        </span>
                                        <span className="text-xs text-slate-400">• {c.date}</span>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">
                                        « {c.motivation} »
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => refuserCandidat(c.id)}
                                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium flex items-center gap-1 hover:bg-rose-100 cursor-pointer"
                                    >
                                        <UserX className="w-3.5 h-3.5" /> Refuser
                                    </button>
                                    <button
                                        onClick={() => accepterCandidat(c)}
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

            {/* Bloc 2 : Liste des membres actifs et attribution des postes */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <h2 className="text-base font-bold text-slate-900">
                            Effectif actif du club ({membresActifs.length} membres)
                        </h2>
                    </div>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Shield className="w-3.5 h-3.5" /> Modifiez le rôle ou gérez l’inscription du membre
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                <th className="py-3 px-5">Étudiant</th>
                                <th className="py-3 px-5">Filière</th>
                                <th className="py-3 px-5">Statut</th>
                                <th className="py-3 px-5">Poste / Responsabilité</th>
                                <th className="py-3 px-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {membresActifs.map((m) => (
                                <tr key={m.id} className="hover:bg-slate-50/80">
                                    <td className="py-3.5 px-5 font-medium text-slate-900">
                                        {m.nom}
                                    </td>
                                    <td className="py-3.5 px-5 text-slate-600">{m.filiere}</td>
                                    <td className="py-3.5 px-5">
                                        {m.poste !== 'Membre' ? (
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
                                            value={m.poste}
                                            onChange={(e) => changerPoste(m.id, e.target.value)}
                                            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:border-blue-500"
                                        >
                                            <option value="Membre">Membre</option>
                                            <option value="Président">Président</option>
                                            <option value="Vice-Présidente">Vice-Président(e)</option>
                                            <option value="Trésorière">Trésorier(ère)</option>
                                            <option value="Secrétaire Général">Secrétaire Général</option>
                                            <option value="Responsable Communication">Responsable Communication</option>
                                        </select>
                                    </td>
                                    <td className="py-3.5 px-5 text-right">
                                        {m.poste !== 'Président' && (
                                            <button
                                                type="button"
                                                onClick={() => setMembreToDeactivate(m)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-xs font-medium transition cursor-pointer"
                                            >
                                                <UserMinus className="w-3.5 h-3.5" />
                                                <span>Rendre inactif</span>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bloc 3 : Membres inactifs (désinscrits du club) */}
            {membresInactifs.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
                        <div>
                            <h2 className="text-sm font-bold text-slate-800">
                                Membres inactifs / Désinscrits ({membresInactifs.length})
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Ces étudiants ne sont plus inscrits dans l’effectif actif du club.
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                                    <th className="py-2.5 px-5">Étudiant</th>
                                    <th className="py-2.5 px-5">Filière</th>
                                    <th className="py-2.5 px-5">Statut</th>
                                    <th className="py-2.5 px-5">Date / Motif</th>
                                    <th className="py-2.5 px-5 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {membresInactifs.map((m) => (
                                    <tr key={m.id} className="bg-slate-50/40 text-slate-500">
                                        <td className="py-3 px-5 font-medium text-slate-700">
                                            {m.nom}
                                        </td>
                                        <td className="py-3 px-5 text-xs">{m.filiere}</td>
                                        <td className="py-3 px-5">
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200/80 text-slate-600">
                                                Inactif (Non inscrit)
                                            </span>
                                        </td>
                                        <td className="py-3 px-5 text-xs">
                                            {m.dateSortie} • {m.motif}
                                        </td>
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

            {/* MODALE DE CONFIRMATION : RENDRE UN MEMBRE INACTIF */}
            <Modal
                show={Boolean(membreToDeactivate)}
                onClose={() => setMembreToDeactivate(null)}
                maxWidth="md"
            >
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
                                Cet étudiant ne sera plus inscrit dans l’effectif actif du club et perdra son accès membre.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={confirmerDesactivation} className="mt-4 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Motif (optionnel)
                            </label>
                            <input
                                type="text"
                                value={motifInactivite}
                                onChange={(e) => setMotifInactivite(e.target.value)}
                                placeholder="Ex: Retrait volontaire, fin de mandat, absence prolongée..."
                                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-400"
                            />
                        </div>

                        <div className="flex justify-end gap-2.5 pt-2">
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
                        </div>
                    </form>
                </div>
            </Modal>
        </AppLayout>
    );
}