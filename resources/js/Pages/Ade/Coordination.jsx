import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import {
    Calendar,
    MapPin,
    Users,
    Check,
    X,
    Edit3,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Eye,
    Wallet,
    Package
} from 'lucide-react';

const DECISIONS = {
    'Validée ADE': 'AVISE',
    'Report demandé': 'A_REVOIR',
    'Refusée': 'REFUSEE',
};

export default function Coordination({ activites = [] }) {
    // Activité sélectionnée pour l'affichage complet via l'icône œil
    const [activiteDetails, setActiviteDetails] = useState(null);

    // Texte saisi par l'ADE pour chaque activité (stocké par id)
    const [avisSaisis, setAvisSaisis] = useState({});

    const handleChangeAvis = (id, valeur) => {
        setAvisSaisis({ ...avisSaisis, [id]: valeur });
    };

    const traiterActivite = (id, nouveauStatut) => {
        const texteSaisi = (avisSaisis[id] || '').trim();

        if ((nouveauStatut === 'Report demandé' || nouveauStatut === 'Refusée') && !texteSaisi) {
            alert('Veuillez écrire votre avis ou le motif dans la zone de texte avant de continuer.');
            return;
        }

        // Étape 2 du workflow : avis de l'ADE
        router.post(
            `/ade/activites/${id}/avis`,
            { decision: DECISIONS[nouveauStatut], commentaire: texteSaisi },
            {
                preserveScroll: true,
                onSuccess: () => setAvisSaisis({ ...avisSaisis, [id]: '' }),
            }
        );
    };

    const enAttenteCount = activites.filter((a) => a.statut === 'En attente ADE').length;
    const conflitsCount = activites.filter((a) => a.conflit !== null).length;

    return (
        <AppLayout
            title="Coordination & Avis"
            breadcrumbs={[
                { label: 'Espace ADE' },
                { label: 'Coordination & Avis' },
            ]}
        >
            <Head title="Coordination & Avis — Espace ADE" />

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Coordination Inter-Clubs & Avis ADE
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Consultez le dossier complet de chaque activité, vérifiez les dates et rédigez l’avis de l’ADE.
                </p>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Demandes à examiner</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{enAttenteCount}</p>
                    </div>
                    <div
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                    >
                        <Clock className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Chevauchements détectés</p>
                        <p className="text-2xl font-bold text-amber-700 mt-1">{conflitsCount}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Activités visées ADE</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">
                            {activites.filter((a) => a.statut === 'Validée ADE').length}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Grille des activités (2 cartes par ligne) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {activites.map((act) => (
                    <div
                        key={act.id}
                        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm"
                    >
                        <div>
                            {/* Ligne du haut : Club + Statut + Icône Œil */}
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                    {act.club}
                                </span>

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            act.statut === 'Validée ADE'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : act.statut === 'Refusée'
                                                ? 'bg-rose-50 text-rose-700'
                                                : act.statut === 'Report demandé'
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-slate-100 text-slate-700'
                                        }`}
                                    >
                                        {act.statut}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setActiviteDetails(act)}
                                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition cursor-pointer"
                                        title="Voir toutes les informations de l'activité"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-base font-bold text-slate-900">{act.titre}</h3>
                            <p className="text-xs text-emerald-700 font-medium mt-1">
                                ✓ {act.parrain}
                            </p>

                            {/* Alerte de chevauchement si détecté */}
                            {act.conflit && (
                                <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <span>{act.conflit}</span>
                                </div>
                            )}

                            {/* Infos principales */}
                            <div className="space-y-1.5 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                    <span>
                                        {act.date} ({act.horaire})
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Lieu souhaité : {act.lieu}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{act.participants} • Budget : {act.budget}</span>
                                </div>
                            </div>

                            {/* Affichage de l'avis enregistré si déjà traité */}
                            {act.remarque && (
                                <div className="mt-3 p-2.5 rounded-lg bg-slate-50 text-xs text-slate-700 border border-slate-200">
                                    <strong>Avis ADE enregistré :</strong> {act.remarque}
                                </div>
                            )}

                            {/* Zone de texte pour écrire l'avis ADE */}
                            {act.peutStatuer && (
                            <div className="mt-4">
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Rédiger l’avis / observation de l’ADE :
                                </label>
                                <textarea
                                    rows={2}
                                    value={avisSaisis[act.id] || ''}
                                    onChange={(e) => handleChangeAvis(act.id, e.target.value)}
                                    placeholder="Écrivez votre avis (disponibilité calendrier, matériel ADE, proposition de report...)"
                                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            )}
                        </div>

                        {/* Boutons d'action ADE (uniquement pour les demandes en attente d'avis) */}
                        {act.peutStatuer && (
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => traiterActivite(act.id, 'Refusée')}
                                className="flex-1 py-2 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" /> Refuser
                            </button>

                            <button
                                type="button"
                                onClick={() => traiterActivite(act.id, 'Report demandé')}
                                style={{ backgroundColor: '#E1A624' }}
                                className="flex-1 py-2 px-2.5 rounded-lg hover:opacity-90 text-white text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5" /> Reporter
                            </button>

                            <button
                                type="button"
                                onClick={() => traiterActivite(act.id, 'Validée ADE')}
                                className="flex-1 py-2 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <Check className="w-3.5 h-3.5" /> Valider
                            </button>
                        </div>
                        )}
                    </div>
                ))}
            </div>

            {/* FENÊTRE DÉTAILS COMPLETS (OUVERTE PAR L'ICÔNE EYE) */}
            {activiteDetails && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                    {activiteDetails.club} • {activiteDetails.categorie}
                                </span>
                                <h2 className="text-lg font-bold text-slate-900 mt-1">
                                    {activiteDetails.titre}
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Soumis par : {activiteDetails.president} (Président du club)
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setActiviteDetails(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Grille récapitulative des informations fournies par le président */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4 text-xs">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <span className="text-slate-400 block">Date & Horaire</span>
                                <span className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                                    {activiteDetails.date} ({activiteDetails.horaire})
                                </span>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <span className="text-slate-400 block">Salle / Espace souhaité</span>
                                <span className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                                    {activiteDetails.lieu}
                                </span>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <span className="text-slate-400 block">Nombre de participants estimé</span>
                                <span className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                                    <Users className="w-3.5 h-3.5 text-blue-600" />
                                    {activiteDetails.participants}
                                </span>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <span className="text-slate-400 block">Budget prévisionnel</span>
                                <span className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                                    <Wallet className="w-3.5 h-3.5" style={{ color: '#E1A624' }} />
                                    {activiteDetails.budget}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-4 text-sm">
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Objectifs & Programme détaillé
                                </h3>
                                <p className="text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed text-xs">
                                    {activiteDetails.description}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Besoins matériels & logistiques
                                </h3>
                                <p className="text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs flex items-start gap-2">
                                    <Package className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                                    <span>{activiteDetails.logistique}</span>
                                </p>
                            </div>

                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Validation étape précédente
                                </h3>
                                <p className="text-emerald-800 bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs font-medium">
                                    ✓ {activiteDetails.parrain}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setActiviteDetails(null)}
                                style={{ backgroundColor: '#1E293B' }}
                                className="px-5 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                            >
                                Fermer la fiche
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}