import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { History, Search, FileText, Eye, X, CheckCircle2, Award, Users } from 'lucide-react';

export default function Historique() {
    const [recherche, setRecherche] = useState('');
    const [filtreAnnee, setFiltreAnnee] = useState('Toutes');
    const [archiveSelectionnee, setArchiveSelectionnee] = useState(null);

    const archives = [
        {
            id: 101,
            annee: '2026/2027',
            titre: 'Conférence : Intelligence Embarquée & Industrie 4.0',
            club: 'Club Robotique ENSET',
            date: '18 Fév 2027',
            salle: 'CONF-01 — Salle de Conférences',
            participantsReels: 112,
            resumeBilan:
                'Conférence très suivie par les étudiants de 1ère et 2ème année avec deux intervenants industriels.',
            statut: 'Réalisée',
        },
        {
            id: 102,
            annee: '2026/2027',
            titre: 'Journée d’Intégration des Nouveaux Élèves Ingénieurs',
            club: 'ADE ENSET Mohammedia',
            date: '14 Oct 2026',
            salle: 'AMPHI-A & Hall Principal',
            participantsReels: 320,
            resumeBilan:
                'Présentation officielle des clubs de l’école, stands d’inscription et mot d’ouverture de la direction.',
            statut: 'Réalisée',
        },
        {
            id: 103,
            annee: '2025/2026',
            titre: 'ENSET BotChallenge 2026 (Édition précédente)',
            club: 'Club Robotique ENSET',
            date: '28 Mars 2026',
            salle: 'AMPHI-A & Hall Principal',
            participantsReels: 145,
            resumeBilan:
                '18 équipes participantes issues de 6 écoles d’ingénieurs. Remise des trophées en clôture.',
            statut: 'Réalisée',
        },
    ];

    const archivesFiltrees = archives.filter((item) => {
        const matchTexte =
            item.titre.toLowerCase().includes(recherche.toLowerCase()) ||
            item.club.toLowerCase().includes(recherche.toLowerCase());
        const matchAnnee = filtreAnnee === 'Toutes' || item.annee === filtreAnnee;
        return matchTexte && matchAnnee;
    });

    return (
        <AppLayout
            title="Historique des Activités"
            breadcrumbs={[
                { label: 'Navigation Générale' },
                { label: 'Historique' },
            ]}
        >
            <Head title="Historique — ENSET" />

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Historique des Activités Parauniversitaires
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Consultez les événements passés organisés par les clubs de l’ENSET Mohammedia.
                </p>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Activités réalisées</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{archives.length}</p>
                    </div>
                    <div
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                    >
                        <History className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Participation cumulée</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">577</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Taux de réalisation</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">100%</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Award className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Barre de recherche et filtre année */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                        placeholder="Rechercher par titre ou par club..."
                        className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                </div>

                <select
                    value={filtreAnnee}
                    onChange={(e) => setFiltreAnnee(e.target.value)}
                    className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                    <option value="Toutes">Toutes les années</option>
                    <option value="2026/2027">Année 2026/2027</option>
                    <option value="2025/2026">Année 2025/2026</option>
                </select>
            </div>

            {/* Tableau historique */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">
                        Liste des activités archivées ({archivesFiltrees.length})
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                <th className="py-3 px-5">Année</th>
                                <th className="py-3 px-5">Activité & Club</th>
                                <th className="py-3 px-5">Date & Salle</th>
                                <th className="py-3 px-5">Participants</th>
                                <th className="py-3 px-5">Statut</th>
                                <th className="py-3 px-5 text-right">Détails</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {archivesFiltrees.map((a) => (
                                <tr key={a.id} className="hover:bg-slate-50/80">
                                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                                        {a.annee}
                                    </td>
                                    <td className="py-3.5 px-5">
                                        <p className="font-bold text-slate-900">{a.titre}</p>
                                        <span className="text-xs text-blue-600 font-medium">
                                            {a.club}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-5 text-xs text-slate-600">
                                        <p>{a.date}</p>
                                        <p className="text-slate-400">{a.salle}</p>
                                    </td>
                                    <td className="py-3.5 px-5 text-slate-700 font-medium">
                                        {a.participantsReels}
                                    </td>
                                    <td className="py-3.5 px-5">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                            <CheckCircle2 className="w-3 h-3" /> {a.statut}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-5 text-right">
                                        <button
                                            type="button"
                                            onClick={() => setArchiveSelectionnee(a)}
                                            style={{
                                                backgroundColor: 'rgba(225, 166, 36, 0.15)',
                                                color: '#E1A624',
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.backgroundColor = '#E1A624';
                                                e.currentTarget.style.color = '#FFFFFF';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = 'rgba(225, 166, 36, 0.15)';
                                                e.currentTarget.style.color = '#E1A624';
                                            }}
                                            className="p-1.5 rounded-lg transition cursor-pointer"
                                            title="Consulter le résumé"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODALE RÉSUMÉ */}
            {archiveSelectionnee && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                            <div>
                                <span className="text-xs font-bold uppercase text-blue-600">
                                    {archiveSelectionnee.club} • {archiveSelectionnee.annee}
                                </span>
                                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                                    {archiveSelectionnee.titre}
                                </h2>
                            </div>
                            <button
                                onClick={() => setArchiveSelectionnee(null)}
                                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3 mt-4 text-xs text-slate-700">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                                <p><strong>Date :</strong> {archiveSelectionnee.date}</p>
                                <p><strong>Lieu :</strong> {archiveSelectionnee.salle}</p>
                                <p><strong>Participants :</strong> {archiveSelectionnee.participantsReels} étudiants</p>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <p className="font-semibold mb-1">Compte-rendu :</p>
                                <p className="leading-relaxed text-slate-600">
                                    {archiveSelectionnee.resumeBilan}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end">
                            <button
                                onClick={() => setArchiveSelectionnee(null)}
                                style={{ backgroundColor: '#1E293B' }}
                                className="px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}