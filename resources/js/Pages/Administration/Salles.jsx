import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import {
    Building2,
    Calendar,
    Users,
    Check,
    X,
    Eye,
    Clock,
    CheckCircle2,
    Package,
    MapPin,
    Plus
} from 'lucide-react';

export default function Salles() {
    // Liste dynamique alignée avec les colonnes de ta table SQL `salles`
    const [sallesDisponibles, setSallesDisponibles] = useState([
        {
            id: 1,
            code_salle: 'AMPHI-A',
            nom: 'Amphithéâtre A',
            type_espace: 'AMPHITHEATRE',
            batiment: 'Bloc Central',
            capacite: 250,
            equipements: 'Vidéoprojecteur, Sonorisation',
            est_disponible: true,
        },
        {
            id: 2,
            code_salle: 'AMPHI-B',
            nom: 'Amphithéâtre B',
            type_espace: 'AMPHITHEATRE',
            batiment: 'Bloc Central',
            capacite: 180,
            equipements: 'Vidéoprojecteur, Micros',
            est_disponible: true,
        },
        {
            id: 3,
            code_salle: 'CONF-01',
            nom: 'Salle de Conférences',
            type_espace: 'SALLE_CONFERENCE',
            batiment: 'Administration',
            capacite: 120,
            equipements: 'Visioconférence, Écran',
            est_disponible: true,
        },
        {
            id: 4,
            code_salle: 'TP-B2',
            nom: 'Salle TP Automatisme B2',
            type_espace: 'SALLE_COURS',
            batiment: 'Département GE',
            capacite: 40,
            equipements: 'Postes PC, Vidéoprojecteur',
            est_disponible: true,
        },
    ]);

    // Ouverture / fermeture de la petite modale d'ajout
    const [modaleAjoutOuverte, setModaleAjoutOuverte] = useState(false);

    // Champs alignés avec la table SQL `salles`
    const [codeSalle, setCodeSalle] = useState('');
    const [nomSalle, setNomSalle] = useState('');
    const [typeEspace, setTypeEspace] = useState('AMPHITHEATRE');
    const [batiment, setBatiment] = useState('');
    const [capacite, setCapacite] = useState('');
    const [equipements, setEquipements] = useState('');
    const [estDisponible, setEstDisponible] = useState(true);

    const ajouterSalle = (e) => {
        e.preventDefault();
        if (!codeSalle.trim() || !nomSalle.trim() || !batiment.trim()) return;

        setSallesDisponibles([
            ...sallesDisponibles,
            {
                id: Date.now(),
                code_salle: codeSalle.toUpperCase(),
                nom: nomSalle,
                type_espace: typeEspace,
                batiment: batiment,
                capacite: Number(capacite) || 50,
                equipements: equipements || '',
                est_disponible: estDisponible,
            },
        ]);

        // Réinitialisation et fermeture de la modale
        setCodeSalle('');
        setNomSalle('');
        setTypeEspace('AMPHITHEATRE');
        setBatiment('');
        setCapacite('');
        setEquipements('');
        setEstDisponible(true);
        setModaleAjoutOuverte(false);
    };

    // Demandes d'affectation de salles reçues
    const [demandesSalles, setDemandesSalles] = useState([
        {
            id: 201,
            club: 'Club Robotique ENSET',
            titre: 'Hackathon National "ENSET BotChallenge 2027"',
            date: '24 Mars 2027',
            horaire: '08:30 - 18:30',
            salleDemandee: 'Amphithéâtre A',
            participants: '120 étudiants',
            description:
                'Compétition inter-écoles de robotique autonome avec 3 épreuves techniques et remise des prix en clôture.',
            logistique: '4 micros sans fil, 2 vidéoprojecteurs, 15 tables de stands, multiprises.',
            avisParrain: 'Pr. A. Benmoussa — Avis favorable.',
            avisAde: 'ADE — Avis favorable, calendrier libre.',
            salleAffectee: 'AMPHI-A — Amphithéâtre A (250 places)',
            statut: 'En attente salle',
        },
        {
            id: 202,
            club: 'Club Robotique ENSET',
            titre: 'Atelier d’Initiation ROS2 & Capteurs LiDAR',
            date: '04 Avr 2027',
            horaire: '14:00 - 17:30',
            salleDemandee: 'Salle TP Automatisme B2',
            participants: '35 membres',
            description:
                'Session pratique dédiée aux membres de 1ère année sur ROS2 et capteurs LiDAR.',
            logistique: 'Vidéoprojecteur et tableau blanc.',
            avisParrain: 'Pr. A. Benmoussa — Avis favorable.',
            avisAde: 'ADE — Avis favorable.',
            salleAffectee: 'TP-B2 — Salle TP Automatisme B2 (40 places)',
            statut: 'Salle affectée',
        },
    ]);

    const [dossierDetails, setDossierDetails] = useState(null);

    const changerSalle = (id, nouvelleSalle) => {
        setDemandesSalles(
            demandesSalles.map((d) =>
                d.id === id ? { ...d, salleAffectee: nouvelleSalle } : d
            )
        );
    };

    const traiterAffectation = (id, nouveauStatut) => {
        setDemandesSalles(
            demandesSalles.map((d) =>
                d.id === id ? { ...d, statut: nouveauStatut } : d
            )
        );
    };

    const enAttenteCount = demandesSalles.filter((d) => d.statut === 'En attente salle').length;
    const affecteesCount = demandesSalles.filter((d) => d.statut === 'Salle affectée').length;

    return (
        <AppLayout
            title="Affectation des Salles"
            breadcrumbs={[
                { label: 'Espace Administration' },
                { label: 'Gestion des Salles' },
            ]}
        >
            <Head title="Gestion des Salles — Administration" />

            {/* En-tête avec bouton "+ Ajouter une salle" */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Gestion & Affectation des Locaux
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Affectez les salles disponibles aux activités déjà validées par le Parrain et l’ADE.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setModaleAjoutOuverte(true)}
                    style={{ backgroundColor: '#E1A624' }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 transition cursor-pointer shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span>Ajouter une salle</span>
                </button>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Demandes en attente de salle</p>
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
                        <p className="text-xs text-slate-500">Salles officiellement réservées</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{affecteesCount}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Espaces gérés sur le campus</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{sallesDisponibles.length}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Building2 className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* DEMANDES D'AFFECTATION DES SALLES */}
            <h2 className="text-base font-bold text-slate-900 mb-3">
                Demandes d’affectation de salles ({demandesSalles.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {demandesSalles.map((item) => (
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
                                            item.statut === 'Salle affectée'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : item.statut === 'Refusée (Locaux indisponibles)'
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
                                        title="Voir le dossier complet"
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
                                    <Users className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Effectif prévu : {item.participants}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Souhait du club : {item.salleDemandee}</span>
                                </div>
                            </div>

                            {/* Sélecteur de salle (uniquement les salles disponibles) */}
                            <div className="mt-4">
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Salle / Espace affecté par l’Administration :
                                </label>
                                <select
                                    value={item.salleAffectee}
                                    onChange={(e) => changerSalle(item.id, e.target.value)}
                                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white text-slate-800 focus:outline-none focus:border-blue-500"
                                >
                                    {sallesDisponibles
                                        .filter((s) => s.est_disponible)
                                        .map((s) => {
                                            const libelle = `${s.code_salle} — ${s.nom} (${s.capacite} places)`;
                                            return (
                                                <option key={s.id} value={libelle}>
                                                    {libelle}
                                                </option>
                                            );
                                        })}
                                </select>
                            </div>
                        </div>

                        {/* Boutons de décision */}
                        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    traiterAffectation(item.id, 'Refusée (Locaux indisponibles)')
                                }
                                className="flex-1 py-2 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" /> Indisponible
                            </button>

                            <button
                                type="button"
                                onClick={() => traiterAffectation(item.id, 'Salle affectée')}
                                style={{ backgroundColor: '#1E293B' }}
                                className="flex-1 py-2 px-3 rounded-lg hover:opacity-90 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                            >
                                <Check className="w-3.5 h-3.5" /> Confirmer la salle
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* PETIT FORMULAIRE (MODALE) ALIGNÉ SUR LA TABLE SQL `salles` */}
            {modaleAjoutOuverte && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h2 className="text-base font-bold text-slate-900">
                                Ajouter une nouvelle salle
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModaleAjoutOuverte(false)}
                                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={ajouterSalle} className="space-y-4 mt-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Code salle *
                                    </label>
                                    <input
                                        type="text"
                                        value={codeSalle}
                                        onChange={(e) => setCodeSalle(e.target.value)}
                                        placeholder="Ex: AMPHI-C ou C12"
                                        required
                                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 uppercase"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Type d’espace *
                                    </label>
                                    <select
                                        value={typeEspace}
                                        onChange={(e) => setTypeEspace(e.target.value)}
                                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                                    >
                                        <option value="AMPHITHEATRE">Amphithéâtre</option>
                                        <option value="SALLE_CONFERENCE">Salle de conférence</option>
                                        <option value="SALLE_COURS">Salle de cours / TP</option>
                                        <option value="HALL">Hall d’exposition</option>
                                        <option value="TERRAIN_SPORT">Terrain de sport</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Nom de la salle / espace *
                                </label>
                                <input
                                    type="text"
                                    value={nomSalle}
                                    onChange={(e) => setNomSalle(e.target.value)}
                                    placeholder="Ex: Amphithéâtre C ou Salle TP Réseaux"
                                    required
                                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Bâtiment / Bloc *
                                    </label>
                                    <input
                                        type="text"
                                        value={batiment}
                                        onChange={(e) => setBatiment(e.target.value)}
                                        placeholder="Ex: Bloc Central, Département GI..."
                                        required
                                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Capacité maximale (places) *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={capacite}
                                        onChange={(e) => setCapacite(e.target.value)}
                                        placeholder="Ex: 60"
                                        required
                                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Équipements (optionnel)
                                </label>
                                <input
                                    type="text"
                                    value={equipements}
                                    onChange={(e) => setEquipements(e.target.value)}
                                    placeholder="Ex: Vidéoprojecteur, sonorisation, climatisation..."
                                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={estDisponible}
                                    onChange={(e) => setEstDisponible(e.target.checked)}
                                    className="rounded border-slate-300 text-blue-600"
                                />
                                <span>Salle disponible immédiatement à la réservation</span>
                            </label>

                            <div className="pt-2 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setModaleAjoutOuverte(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="px-4 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                                >
                                    Enregistrer la salle
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODALE DÉTAILS COMPLETS DU DOSSIER */}
            {dossierDetails && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 shadow-xl">
                        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                            <div>
                                <span className="text-xs font-bold uppercase text-blue-600">
                                    {dossierDetails.club}
                                </span>
                                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                                    {dossierDetails.titre}
                                </h2>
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
                                <strong>Description :</strong> {dossierDetails.description}
                            </p>
                            <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-start gap-2">
                                <Package className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                                <span>
                                    <strong>Logistique demandée :</strong> {dossierDetails.logistique}
                                </span>
                            </p>
                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                                <p>✓ {dossierDetails.avisParrain}</p>
                                <p>✓ {dossierDetails.avisAde}</p>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end">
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