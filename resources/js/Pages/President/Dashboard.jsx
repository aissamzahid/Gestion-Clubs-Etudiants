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
    ArrowRight,
    XCircle
} from 'lucide-react';

export default function Dashboard({ club = null, kpis = null, mesDemandes = [] }) {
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
                        Tableau de bord — {club ? club.nom : 'Aucun club rattaché'}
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
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis?.membres ?? 0}</p>
                        <p className="text-xs text-emerald-600 mt-1">+{kpis?.candidatures ?? 0} candidatures en attente</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-medium text-slate-500">Activités Validées</span>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis?.validees ?? 0}</p>
                        <p className="text-xs text-slate-400 mt-1">Sur {kpis?.demandes ?? 0} demandes du mandat</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Calendar className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-medium text-slate-500">Budget Engagé</span>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis?.budgetEngage ?? '0 MAD'}</p>
                        <p className="text-xs text-slate-400 mt-1">Budgets estimés des demandes en cours et validées</p>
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
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis?.bilansADeposer ?? 0}</p>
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
                            Circuit : Président → Parrain → ADE → Vie Estudiantine → Vice-Directeur (salle) & Secrétaire Générale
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

                {mesDemandes.length === 0 && (
                    <p className="text-sm text-slate-500">
                        Aucune demande pour le mandat courant.{' '}
                        <Link href="/president/nouvelle-activite" className="font-medium text-blue-600 hover:underline">
                            Proposer une activité
                        </Link>
                    </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mesDemandes.map((item) => (
                        <div
                            key={item.id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <Link href={`/activites/${item.id}`} className="text-sm font-bold text-slate-900 leading-snug hover:text-blue-700">
                                        {item.titre}
                                    </Link>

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
                                    {item.statut === 'refuse' && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                                            <XCircle className="w-3 h-3" /> {item.etapeActuelle.startsWith('Annulée') ? 'Annulée' : 'Refusée'}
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
                                    {item.code} • {item.date} • {item.lieu} • Budget : {item.budget}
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
                                                    : item.statut === 'refuse'
                                                    ? '#E11D48'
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