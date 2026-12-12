import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Calendar, MapPin, Check, X, Edit3, FileText, Wallet } from 'lucide-react';

export default function MonClub() {
    // Onglet actif : 'demandes', 'bilans' ou 'membres'
    const [onglet, setOnglet] = useState('demandes');

    // Liste simple des demandes d'activités
    const [demandes, setDemandes] = useState([
        {
            id: 1,
            titre: 'Compétition Robotique ENSET 2027',
            date: '24 Mars 2027',
            lieu: 'Amphithéâtre A',
            budget: '4 500 MAD',
            description: 'Compétition inter-écoles de robotique avec remise des prix.',
            statut: 'En attente',
            remarque: '',
        },
        {
            id: 2,
            titre: 'Atelier Initiation Arduino & Capteurs',
            date: '04 Avr 2027',
            lieu: 'Salle TP B2',
            budget: '600 MAD',
            description: 'Formation pratique pour les nouveaux membres de 1ère année.',
            statut: 'En attente',
            remarque: '',
        },
        {
            id: 3,
            titre: 'Conférence Industrie 4.0',
            date: '18 Fév 2027',
            lieu: 'Salle de Conférences',
            budget: '0 MAD',
            description: 'Intervention d’un ingénieur partenaire sur l’embarqué.',
            statut: 'Acceptée',
            remarque: 'Très bon sujet, avis favorable.',
        },
    ]);

    // Liste simple des bilans à viser
    const [bilans, setBilans] = useState([
        {
            id: 1,
            activite: 'Journée Portes Ouvertes',
            date: '28 Jan 2027',
            depenses: '1 140 MAD / 1 200 MAD',
            resume: 'Démonstration de 4 robots devant 95 étudiants.',
            statut: 'À viser',
        },
        {
            id: 2,
            activite: 'Workshop Conception PCB',
            date: '12 Déc 2026',
            depenses: '450 MAD / 450 MAD',
            resume: '30 étudiants formés sur KiCad.',
            statut: 'Visé',
        },
    ]);

    // Liste simple des membres du club
    const membres = [
        { id: 1, nom: 'Youssef Berrada', role: 'Président', filiere: '3ème année GL' },
        { id: 2, nom: 'Salma Ben Lamghar', role: 'Trésorière', filiere: '2ème année GL' },
        { id: 3, nom: 'Imane Chraibi', role: 'Vice-Présidente', filiere: '2ème année IISE' },
        { id: 4, nom: 'Mehdi El Alami', role: 'Secrétaire Général', filiere: '2ème année GE' },
        { id: 5, nom: 'Amina Tazi', role: 'Membre', filiere: '1ère année GESI' },
    ];

    // Fonction simple pour changer le statut d'une demande
    const traiterDemande = (id, nouveauStatut) => {
        let commentaire = '';
        if (nouveauStatut === 'À modifier' || nouveauStatut === 'Refusée') {
            commentaire = window.prompt('Entrez votre commentaire pour le club :') || '';
        }

        const nouvelleListe = demandes.map((d) => {
            if (d.id === id) {
                return { ...d, statut: nouveauStatut, remarque: commentaire };
            }
            return d;
        });
        setDemandes(nouvelleListe);
    };

    // Fonction simple pour viser un bilan
    const viserBilan = (id) => {
        const nouvelleListe = bilans.map((b) => {
            if (b.id === id) {
                return { ...b, statut: 'Visé' };
            }
            return b;
        });
        setBilans(nouvelleListe);
    };

    return (
        <AppLayout title="Mon Club" breadcrumbs={[{ label: 'Espace Parrain' }, { label: 'Mon Club' }]}>
            <Head title="Mon Club" />

            {/* En-tête du club parrainé */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div
                        style={{ backgroundColor: '#1E293B' }}
                        className="w-12 h-12 rounded-xl text-white font-bold text-lg flex items-center justify-center"
                    >
                        R
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Club Robotique ENSET</h1>
                        <p className="text-sm text-slate-500">
                            Catégorie : Technique • Président : Youssef Berrada
                        </p>
                    </div>
                </div>

                <span
                    style={{ backgroundColor: '#E1A624' }}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                >
                    Espace Parrain
                </span>
            </div>

            {/* 3 Cartes KPI simples */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <p className="text-xs text-slate-500">Demandes en attente</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                        {demandes.filter((d) => d.statut === 'En attente').length}
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <p className="text-xs text-slate-500">Bilans à viser</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                        {bilans.filter((b) => b.statut === 'À viser').length}
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <p className="text-xs text-slate-500">Membres du club</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{membres.length}</p>
                </div>
            </div>

            {/* Barre des 3 onglets */}
            <div className="flex gap-6 border-b border-slate-200 mb-6">
                <button
                    onClick={() => setOnglet('demandes')}
                    className={`pb-3 text-sm font-medium border-b-2 cursor-pointer ${
                        onglet === 'demandes'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500'
                    }`}
                >
                    Demandes à valider ({demandes.length})
                </button>

                <button
                    onClick={() => setOnglet('bilans')}
                    className={`pb-3 text-sm font-medium border-b-2 cursor-pointer ${
                        onglet === 'bilans'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500'
                    }`}
                >
                    Bilans à viser ({bilans.length})
                </button>

                <button
                    onClick={() => setOnglet('membres')}
                    className={`pb-3 text-sm font-medium border-b-2 cursor-pointer ${
                        onglet === 'membres'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500'
                    }`}
                >
                    Membres & Bureau ({membres.length})
                </button>
            </div>

            {/* CONTENU ONGLET 1 : DEMANDES EN GRILLE (2 À 3 PAR LIGNE) */}
            {onglet === 'demandes' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {demandes.map((d) => (
                        <div
                            key={d.id}
                            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm"
                        >
                            {/* Haut de la carte : Badge statut + Titre + Infos */}
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span
                                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                            d.statut === 'Acceptée'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : d.statut === 'Refusée'
                                                ? 'bg-rose-50 text-rose-700'
                                                : d.statut === 'À modifier'
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-slate-100 text-slate-700'
                                        }`}
                                    >
                                        {d.statut}
                                    </span>
                                    <span className="text-xs font-medium text-slate-400">
                                        #{d.id}
                                    </span>
                                </div>

                                <h3 className="text-base font-bold text-slate-900 leading-snug">
                                    {d.titre}
                                </h3>

                                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                    {d.description}
                                </p>

                                <div className="space-y-1.5 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>{d.date}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>{d.lieu}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>Budget : {d.budget}</span>
                                    </div>
                                </div>

                                {d.remarque && (
                                    <p className="mt-3 p-2.5 rounded-lg bg-slate-50 text-xs text-slate-700 border border-slate-200">
                                        <strong>Remarque :</strong> {d.remarque}
                                    </p>
                                )}
                            </div>

                            {/* Bas de la carte : Boutons d'action */}
                            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                                <button
                                    onClick={() => traiterDemande(d.id, 'Refusée')}
                                    className="flex-1 py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                                >
                                    <X className="w-3.5 h-3.5" /> Refuser
                                </button>

                                <button
                                    onClick={() => traiterDemande(d.id, 'À modifier')}
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="flex-1 py-1.5 px-2 rounded-lg hover:opacity-90 text-white text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                                >
                                    <Edit3 className="w-3.5 h-3.5" /> Modifier
                                </button>

                                <button
                                    onClick={() => traiterDemande(d.id, 'Acceptée')}
                                    className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                                >
                                    <Check className="w-3.5 h-3.5" /> Accepter
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* CONTENU ONGLET 2 : BILANS EN GRILLE (2 PAR LIGNE) */}
            {onglet === 'bilans' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {bilans.map((b) => (
                        <div
                            key={b.id}
                            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-base font-bold text-slate-900">
                                            {b.activite}
                                        </h3>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 mt-1">{b.resume}</p>
                                <p className="text-xs text-slate-400 mt-3">
                                    Date : {b.date} • Dépenses : {b.depenses}
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                                {b.statut === 'À viser' ? (
                                    <button
                                        onClick={() => viserBilan(b.id)}
                                        style={{ backgroundColor: '#E1A624' }}
                                        className="px-4 py-2 rounded-lg text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                                    >
                                        Viser le bilan
                                    </button>
                                ) : (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                        Visé ✓
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* CONTENU ONGLET 3 : MEMBRES & BUREAU */}
            {onglet === 'membres' && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                <th className="py-3 px-4">Nom complet</th>
                                <th className="py-3 px-4">Rôle</th>
                                <th className="py-3 px-4">Filière</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {membres.map((m) => (
                                <tr key={m.id}>
                                    <td className="py-3 px-4 font-medium text-slate-900">{m.nom}</td>
                                    <td className="py-3 px-4">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                m.role !== 'Membre'
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {m.role}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500">{m.filiere}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </AppLayout>
    );
}