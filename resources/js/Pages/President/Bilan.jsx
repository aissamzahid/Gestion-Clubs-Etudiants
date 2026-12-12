import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { FileText, Upload, CheckCircle2, Clock } from 'lucide-react';

export default function Bilan() {
    const [bilans, setBilans] = useState([
        {
            id: 1,
            activite: 'Conférence : Intelligence Embarquée & Industrie 4.0',
            date: '18 Fév 2027',
            statut: 'À déposer',
            fichierPdf: '',
            resume: '',
        },
        {
            id: 2,
            activite: 'Journée Portes Ouvertes & Démonstration Drones',
            date: '28 Jan 2027',
            statut: 'En attente de visa Parrain',
            fichierPdf: 'Rapport_Moral_Financier_JPO.pdf',
            resume: '95 visiteurs accueillis, budget dépensé : 1 140 MAD.',
        },
        {
            id: 3,
            activite: 'Workshop Conception PCB sous KiCad',
            date: '12 Déc 2026',
            statut: 'Visé & Archivé',
            fichierPdf: 'Bilan_Workshop_KiCad.pdf',
            resume: '30 étudiants formés, budget respecté (450 MAD).',
        },
    ]);

    const [selectedId, setSelectedId] = useState(1);
    const [participantsReels, setParticipantsReels] = useState('');
    const [depensesReelles, setDepensesReelles] = useState('');
    const [compteRendu, setCompteRendu] = useState('');
    const [nomFichierPdf, setNomFichierPdf] = useState('');

    const handleDeposerBilan = (e) => {
        e.preventDefault();
        setBilans(
            bilans.map((b) =>
                b.id === Number(selectedId)
                    ? {
                          ...b,
                          statut: 'En attente de visa Parrain',
                          fichierPdf: nomFichierPdf || 'Rapport_Bilan_Activite.pdf',
                          resume: `${participantsReels} participants • Dépenses : ${depensesReelles} MAD — ${compteRendu}`,
                      }
                    : b
            )
        );
        setParticipantsReels('');
        setDepensesReelles('');
        setCompteRendu('');
        setNomFichierPdf('');
    };

    const activitesADeposer = bilans.filter((b) => b.statut === 'À déposer');

    return (
        <AppLayout
            title="Bilan & Documents"
            breadcrumbs={[
                { label: 'Espace Président', href: '/president/dashboard' },
                { label: 'Bilan & Documents' },
            ]}
        >
            <Head title="Bilan & Documents — Président" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Bilans Post-Événement & Justificatifs
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Déposez le rapport moral et financier au format PDF après chaque activité pour visa du Parrain.
                </p>
            </div>

            {/* Formulaire de dépôt d'un bilan PDF */}
            {activitesADeposer.length > 0 && (
                <form
                    onSubmit={handleDeposerBilan}
                    className="bg-white rounded-xl border border-slate-200 p-6 mb-8 space-y-4"
                >
                    <h2 className="text-base font-bold text-slate-900">
                        Déposer un nouveau bilan d’activité
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Activité terminée *
                            </label>
                            <select
                                value={selectedId}
                                onChange={(e) => setSelectedId(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                            >
                                {activitesADeposer.map((a) => (
                                    <option key={a.id} value={a.id}>
                                        {a.activite} ({a.date})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Nombre réel de participants *
                            </label>
                            <input
                                type="number"
                                value={participantsReels}
                                onChange={(e) => setParticipantsReels(e.target.value)}
                                placeholder="Ex: 75"
                                required
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Dépenses réelles (MAD) *
                            </label>
                            <input
                                type="number"
                                value={depensesReelles}
                                onChange={(e) => setDepensesReelles(e.target.value)}
                                placeholder="Ex: 0"
                                required
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Compte-rendu synthétique *
                        </label>
                        <textarea
                            rows={3}
                            value={compteRendu}
                            onChange={(e) => setCompteRendu(e.target.value)}
                            placeholder="Résumez le déroulement de l’événement, les retours des étudiants et les éventuels points à améliorer..."
                            required
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Rapport moral & financier (Fichier PDF) *
                        </label>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) =>
                                setNomFichierPdf(e.target.files?.[0]?.name || '')
                            }
                            required
                            className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                        />
                    </div>

                    <div className="pt-2 flex justify-end">
                        <button
                            type="submit"
                            style={{ backgroundColor: '#E1A624' }}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 cursor-pointer"
                        >
                            <Upload className="w-4 h-4" />
                            <span>Transmettre le bilan au Parrain</span>
                        </button>
                    </div>
                </form>
            )}

            {/* Historique des bilans du club */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h2 className="text-base font-bold text-slate-900 mb-4">
                    Historique des bilans du club
                </h2>

                <div className="space-y-3">
                    {bilans.map((b) => (
                        <div
                            key={b.id}
                            className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div>
                                <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-blue-600" />
                                    <h3 className="text-sm font-bold text-slate-900">
                                        {b.activite}
                                    </h3>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                    Date : {b.date}
                                    {b.resume ? ` • ${b.resume}` : ''}
                                </p>
                                {b.fichierPdf && (
                                    <p className="text-xs text-blue-600 font-medium mt-1">
                                        Pièce jointe : {b.fichierPdf}
                                    </p>
                                )}
                            </div>

                            <div className="shrink-0">
                                {b.statut === 'Visé & Archivé' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> {b.statut}
                                    </span>
                                )}
                                {b.statut === 'En attente de visa Parrain' && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                                        <Clock className="w-3.5 h-3.5" /> {b.statut}
                                    </span>
                                )}
                                {b.statut === 'À déposer' && (
                                    <span
                                        style={{
                                            backgroundColor: 'rgba(225, 166, 36, 0.15)',
                                            color: '#9c6f0e',
                                        }}
                                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
                                    >
                                        {b.statut}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}