import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import {
    CheckCircle2,
    Clock,
    Award,
    Eye,
    Check,
    X,
    Calendar,
    MapPin,
    Users,
    Printer,
    FileText
} from 'lucide-react';

export default function ValidationFinale() {
    const [dossiers, setDossiers] = useState([
        {
            id: 201,
            club: 'Club Robotique ENSET',
            president: 'Youssef Berrada',
            titre: 'Hackathon National "ENSET BotChallenge 2027"',
            categorie: 'Compétition / Hackathon',
            date: '24 Mars 2027',
            horaire: '08:30 - 18:30',
            salleOfficielle: 'AMPHI-A — Amphithéâtre A (250 places)',
            participants: '120 étudiants',
            budget: '4 500 MAD',
            description:
                'Compétition inter-écoles de robotique autonome avec 3 épreuves techniques et remise des prix en clôture.',
            visaParrain: 'Pr. A. Benmoussa — Avis favorable',
            visaAde: 'ADE — Avis favorable, calendrier libre',
            visaAdmin: 'Administration — Salle AMPHI-A confirmée',
            statut: 'En attente Vie Estudiantine',
            decisionFinale: '',
        },
        {
            id: 202,
            club: 'Club Robotique ENSET',
            president: 'Youssef Berrada',
            titre: 'Atelier d’Initiation ROS2 & Capteurs LiDAR',
            categorie: 'Formation / Atelier',
            date: '04 Avr 2027',
            horaire: '14:00 - 17:30',
            salleOfficielle: 'TP-B2 — Salle TP Automatisme B2 (40 places)',
            participants: '35 membres',
            budget: '600 MAD',
            description:
                'Session pratique dédiée aux membres de 1ère année sur ROS2 et capteurs LiDAR.',
            visaParrain: 'Pr. A. Benmoussa — Avis favorable',
            visaAde: 'ADE — Avis favorable',
            visaAdmin: 'Administration — Salle TP-B2 confirmée',
            statut: 'Autorisée (Officiel)',
            decisionFinale: 'Autorisation officielle accordée par la Vie Estudiantine.',
        },
        {
            id: 203,
            club: 'Club Robotique ENSET',
            president: 'Youssef Berrada',
            titre: 'Conférence : Intelligence Embarquée & Industrie 4.0',
            categorie: 'Conférence',
            date: '18 Fév 2027',
            horaire: '15:00 - 18:00',
            salleOfficielle: 'CONF-01 — Salle de Conférences (120 places)',
            participants: '110 étudiants',
            budget: '0 MAD',
            description: 'Conférence animée par deux ingénieurs seniors du secteur automobile.',
            visaParrain: 'Pr. A. Benmoussa — Avis favorable',
            visaAde: 'ADE — Avis favorable',
            visaAdmin: 'Administration — Salle CONF-01 confirmée',
            statut: 'Autorisée (Officiel)',
            decisionFinale: 'Validée et publiée sur le calendrier officiel ENSET.',
        },
    ]);

    const [dossierDetails, setDossierDetails] = useState(null);
    const [observations, setObservations] = useState({});

    const handleObservationChange = (id, valeur) => {
        setObservations({ ...observations, [id]: valeur });
    };

    const statuerDossier = (id, nouveauStatut) => {
        const note = (observations[id] || '').trim();

        if (nouveauStatut === 'Refusée' && !note) {
            alert('Veuillez indiquer le motif du refus avant de valider.');
            return;
        }

        setDossiers(
            dossiers.map((d) =>
                d.id === id
                    ? {
                          ...d,
                          statut: nouveauStatut,
                          decisionFinale:
                              note ||
                              'Autorisation officielle accordée par la Responsable de la Vie Estudiantine.',
                      }
                    : d
            )
        );
    };

    const enAttente = dossiers.filter((d) => d.statut === 'En attente Vie Estudiantine').length;
    const autorisees = dossiers.filter((d) => d.statut === 'Autorisée (Officiel)').length;

    return (
        <AppLayout
            title="Validation Finale"
            breadcrumbs={[
                { label: 'Espace Vie Estudiantine' },
                { label: 'Validation Finale' },
            ]}
        >
            <Head title="Validation Finale — Vie Estudiantine" />

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Supervision & Validation Finale des Activités
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Délivrez l’autorisation officielle finale aux activités déjà visées par le Parrain, l’ADE et l’Administration.
                </p>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">En attente d’autorisation finale</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{enAttente}</p>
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
                        <p className="text-xs text-slate-500">Activités officiellement autorisées</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{autorisees}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Clubs actifs supervisés</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">8</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Award className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Liste des dossiers (2 colonnes compactes) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {dossiers.map((item) => (
                    <div
                        key={item.id}
                        className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                    {item.club}
                                </span>

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            item.statut === 'Autorisée (Officiel)'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : item.statut === 'Refusée'
                                                ? 'bg-rose-50 text-rose-700'
                                                : 'bg-amber-100 text-amber-800'
                                        }`}
                                    >
                                        {item.statut}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setDossierDetails(item)}
                                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 cursor-pointer"
                                        title="Consulter le dossier complet et les visas"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-base font-bold text-slate-900">{item.titre}</h3>

                            <div className="space-y-1.5 text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                    <span>
                                        {item.date} ({item.horaire})
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{item.salleOfficielle}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{item.participants} • Budget : {item.budget}</span>
                                </div>
                            </div>

                            {item.decisionFinale && (
                                <p className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                                    <strong>Décision Vie Estudiantine :</strong> {item.decisionFinale}
                                </p>
                            )}

                            {/* Zone d'observation finale */}
                            <div className="mt-3">
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Observation / Visa final (optionnel) :
                                </label>
                                <textarea
                                    rows={2}
                                    value={observations[item.id] || ''}
                                    onChange={(e) => handleObservationChange(item.id, e.target.value)}
                                    placeholder="Ajouter une mention sur l'autorisation officielle..."
                                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Boutons d'action */}
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => statuerDossier(item.id, 'Refusée')}
                                className="py-2 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" /> Refuser
                            </button>

                            <button
                                type="button"
                                onClick={() => statuerDossier(item.id, 'Autorisée (Officiel)')}
                                style={{ backgroundColor: '#1E293B' }}
                                className="flex-1 py-2 px-3 rounded-lg hover:opacity-90 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <Check className="w-3.5 h-3.5" /> Autoriser officiellement
                            </button>

                            {item.statut === 'Autorisée (Officiel)' && (
                                <button
                                    type="button"
                                    onClick={() => alert(`Génération du document PDF officiel pour : "${item.titre}" (Module Back-end)`)}
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="py-2 px-3 rounded-lg hover:opacity-90 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                                    title="Imprimer l'autorisation officielle"
                                >
                                    <Printer className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* MODALE DOSSIER COMPLET (INCLUT L'HISTORIQUE DES 3 VISAS) */}
            {dossierDetails && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 shadow-xl">
                        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                            <div>
                                <span className="text-xs font-bold uppercase text-blue-600">
                                    {dossierDetails.club} • {dossierDetails.categorie}
                                </span>
                                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                                    {dossierDetails.titre}
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Président responsable : {dossierDetails.president}
                                </p>
                            </div>
                            <button
                                onClick={() => setDossierDetails(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3 mt-4 text-xs">
                            <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                                <strong>Objectifs & Programme :</strong> {dossierDetails.description}
                            </p>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-slate-700">
                                <p><strong>Salle affectée :</strong> {dossierDetails.salleOfficielle}</p>
                                <p><strong>Participants estimés :</strong> {dossierDetails.participants}</p>
                                <p><strong>Budget prévisionnel :</strong> {dossierDetails.budget}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                                <p className="font-semibold flex items-center gap-1">
                                    <FileText className="w-3.5 h-3.5" /> Historique des validations :
                                </p>
                                <p>1. {dossierDetails.visaParrain}</p>
                                <p>2. {dossierDetails.visaAde}</p>
                                <p>3. {dossierDetails.visaAdmin}</p>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                onClick={() => alert(`Génération du document PDF officiel pour : "${dossierDetails.titre}" (Module Back-end)`)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5" /> Imprimer la fiche
                            </button>
                            <button
                                onClick={() => setDossierDetails(null)}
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