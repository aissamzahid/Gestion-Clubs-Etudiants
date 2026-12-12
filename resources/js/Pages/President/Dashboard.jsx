import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import {
    PlusCircle,
    Users,
    Calendar,
    Wallet,
    CheckCircle2,
    Clock,
    AlertCircle,
    ArrowRight
} from 'lucide-react';

export default function Dashboard() {
    const mesDemandes = [
        {
            id: 201,
            titre: 'Hackathon National "ENSET BotChallenge 2027"',
            date: '24 Mars 2027',
            lieu: 'Amphithéâtre A',
            budget: '4 500 MAD',
            etapeActuelle: 'En attente avis Parrain (Pr. A. Benmoussa)',
            progression: 25,
            statut: 'en_cours',
        },
        {
            id: 202,
            titre: 'Atelier d’Initiation ROS2 & Capteurs LiDAR',
            date: '04 Avr 2027',
            lieu: 'Salle TP Automatisme B2',
            budget: '600 MAD',
            etapeActuelle: 'Validé Parrain & ADE • Affectation salle en cours',
            progression: 75,
            statut: 'en_cours',
        },
        {
            id: 203,
            titre: 'Conférence : Intelligence Embarquée & Industrie 4.0',
            date: '18 Fév 2027',
            lieu: 'Salle de Conférences',
            budget: '0 MAD',
            etapeActuelle: 'Validée officiellement par la Vie Estudiantine',
            progression: 100,
            statut: 'valide',
        },
        {
            id: 204,
            titre: 'Sortie Technique Usine Automobile',
            date: '15 Mai 2027',
            lieu: 'Extérieur (Kénitra)',
            budget: '3 000 MAD',
            etapeActuelle: 'Modification demandée par le Parrain (devis transport)',
            progression: 25,
            statut: 'a_modifier',
        },
    ];

    return (
        <AppLayout
            title="Tableau de bord Club"
            breadcrumbs={[
                { label: 'Espace Président' },
                { label: 'Tableau de bord Club' },
            ]}
        >
            <Head title="Tableau de bord — Président de Club" />

            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Tableau de bord — Club Robotique ENSET
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Pilotez vos activités, suivez les validations et gérez votre bureau exécutif.
                    </p>
                </div>

                <Link
                    href="/president/nouvelle-activite"
                    style={{ backgroundColor: '#E1A624' }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 transition shrink-0"
                >
                    <PlusCircle className="w-4 h-4" />
                    <span>Proposer une activité</span>
                </Link>
            </div>

            {/* 4 Cartes KPI en grille 2x2 bien équilibrée */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-medium text-slate-500">Membres Actifs</span>
                        <p className="text-2xl font-bold text-slate-900 mt-1">42</p>
                        <p className="text-xs text-emerald-600 mt-1">+3 candidatures en attente</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-medium text-slate-500">Activités Validées</span>
                        <p className="text-2xl font-bold text-slate-900 mt-1">6</p>
                        <p className="text-xs text-slate-400 mt-1">Depuis Octobre 2026</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Calendar className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-medium text-slate-500">Budget Annuel Restant</span>
                        <p className="text-2xl font-bold text-slate-900 mt-1">6 850 MAD</p>
                        <p className="text-xs text-slate-400 mt-1">Sur 12 000 MAD alloués</p>
                    </div>
                    <div
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    >
                        <Wallet className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-medium text-slate-500">Bilans à Déposer</span>
                        <p className="text-2xl font-bold text-slate-900 mt-1">1</p>
                        <p className="text-xs text-slate-400 mt-1">Rapport post-événement requis</p>
                    </div>
                    <div
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    >
                        <AlertCircle className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Suivi du circuit de validation (2 cartes côte à côte) */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Suivi des demandes d’activités
                        </h2>
                        <p className="text-xs text-slate-500">
                            Circuit : Président → Parrain → ADE → Administration (Salle) → Vie Estudiantine
                        </p>
                    </div>
                    <Link
                        href="/president/bilan"
                        className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                    >
                        <span>Gérer les bilans</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mesDemandes.map((item) => (
                        <div
                            key={item.id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                                        {item.titre}
                                    </h3>

                                    {item.statut === 'valide' && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                            <CheckCircle2 className="w-3 h-3" /> Validée
                                        </span>
                                    )}
                                    {item.statut === 'en_cours' && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                                            <Clock className="w-3 h-3" /> {item.progression}%
                                        </span>
                                    )}
                                    {item.statut === 'a_modifier' && (
                                        <span
                                            style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#9c6f0e' }}
                                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
                                        >
                                            <AlertCircle className="w-3 h-3" /> À modifier
                                        </span>
                                    )}
                                </div>

                                <p className="text-xs text-slate-500">
                                    {item.date} • {item.lieu} • Budget : {item.budget}
                                </p>
                            </div>

                            {/* Barre de progression */}
                            <div className="mt-4 pt-3 border-t border-slate-200/70">
                                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        style={{
                                            width: `${item.progression}%`,
                                            backgroundColor:
                                                item.statut === 'valide'
                                                    ? '#059669'
                                                    : item.statut === 'a_modifier'
                                                    ? '#E1A624'
                                                    : '#2563EB',
                                        }}
                                        className="h-full rounded-full transition-all"
                                    />
                                </div>
                                <p className="text-xs text-slate-600 mt-1.5">
                                    <span className="font-medium">{item.etapeActuelle}</span>
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}