import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { History, Search, FileText, Eye, X, Printer, CheckCircle2 } from 'lucide-react';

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
            bilanDepose: true,
            fichierBilan: 'Bilan_Conference_IA_2027.pdf',
            resumeBilan:
                'Conférence très suivie par les étudiants de 1ère et 2ème année. Deux intervenants industriels présents, questions-réponses de 45 minutes.',
            statut: 'Archivée',
        },
        {
            id: 102,
            annee: '2026/2027',
            titre: 'Journée d’Intégration des Nouveaux Élèves Ingénieurs',
            club: 'ADE ENSET Mohammedia',
            date: '14 Oct 2026',
            salle: 'AMPHI-A & Hall Principal',
            participantsReels: 320,
            bilanDepose: true,
            fichierBilan: 'Bilan_Integration_ADE_2026.pdf',
            resumeBilan:
                'Présentation officielle des 8 clubs de l’école, stands d’inscription et mot d’ouverture de la direction.',
            statut: 'Archivée',
        },
        {
            id: 103,
            annee: '2025/2026',
            titre: 'ENSET BotChallenge 2026 (Édition précédente)',
            club: 'Club Robotique ENSET',
            date: '28 Mars 2026',
            salle: 'AMPHI-A & Hall Principal',
            participantsReels: 145,
            bilanDepose: true,
            fichierBilan: 'Rapport_BotChallenge_2026.pdf',
            resumeBilan:
                '18 équipes participantes issues de 6 écoles d’ingénieurs. Remise des trophées présidée par le Directeur de l’ENSET.',
            statut: 'Archivée',
        },
        {
            id: 104,
            annee: '2025/2026',
            titre: 'Tournoi Inter-Filières Futsal',
            club: 'Club Sportif ENSET',
            date: '12 Mai 2026',
            salle: 'Terrain de Sport ENSET',
            participantsReels: 96,
            bilanDepose: false,
            fichierBilan: null,
            resumeBilan: 'Aucun bilan PDF déposé par le bureau sortant.',
            statut: 'Clôturée sans bilan',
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
            title="Historique & Archives"
            breadcrumbs={[
                { label: 'Espace Vie Estudiantine', href: '/vie-estudiantine/validation' },
                { label: 'Historique & Archives' },
            ]}
        >
            <Head title="Historique & Archives — Vie Estudiantine" />

            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Historique & Archives des Activités
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Consultez le registre numérique des activités réalisées, les bilans post-événements et les décisions.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => alert('Exportation du registre des archives en PDF (Module Back-end)')}
                    style={{ backgroundColor: '#1E293B' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold transition cursor-pointer shrink-0"
                >
                    <Printer className="w-4 h-4" />
                    <span>Imprimer le registre</span>
                </button>
            </div>

            {/* Barre de recherche et filtre année */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                        placeholder="Rechercher par titre d'activité ou nom du club..."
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

            {/* Tableau d'archivage */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">
                        Activités archivées ({archivesFiltrees.length})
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
                                <th className="py-3 px-5">Bilan</th>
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
                                        {a.bilanDepose ? (
                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                                <FileText className="w-3.5 h-3.5" /> Déposé
                                            </span>
                                        ) : (
                                            <span className="text-xs text-amber-700 font-medium">
                                                Manquant
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-5">
                                        {a.statut === 'Archivée' ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                                <CheckCircle2 className="w-3 h-3" /> Archivée
                                            </span>
                                        ) : (
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                                                {a.statut}
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-5 text-right">
                                        <button
                                            type="button"
                                            onClick={() => setArchiveSelectionnee(a)}
                                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 cursor-pointer"
                                            title="Consulter l'archive"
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

            {/* MODALE CONSULTATION ARCHIVE & BILAN */}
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
                                <p><strong>Date de réalisation :</strong> {archiveSelectionnee.date}</p>
                                <p><strong>Lieu :</strong> {archiveSelectionnee.salle}</p>
                                <p><strong>Participants réels :</strong> {archiveSelectionnee.participantsReels} étudiants</p>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <p className="font-semibold mb-1">Synthèse du bilan post-événement :</p>
                                <p className="leading-relaxed text-slate-600">
                                    {archiveSelectionnee.resumeBilan}
                                </p>
                                {archiveSelectionnee.fichierBilan && (
                                    <p className="mt-2 text-blue-600 font-medium flex items-center gap-1">
                                        <FileText className="w-3.5 h-3.5" />
                                        Document archivé : {archiveSelectionnee.fichierBilan}
                                    </p>
                                )}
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