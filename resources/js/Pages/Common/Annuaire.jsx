import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Users, Award, Search, Eye, ShieldCheck } from 'lucide-react';

const STATUT_STYLES = {
    ACTIF: { label: 'Actif', classes: 'bg-emerald-50 text-emerald-700' },
    INACTIF: { label: 'Inactif', classes: 'bg-slate-100 text-slate-600' },
    SUSPENDU: { label: 'Suspendu', classes: 'bg-rose-50 text-rose-700' },
};

export default function Annuaire({
    clubs = [],
    bureauAde = [],
    mandatCourant = null,
    kpis = { clubsActifs: 0, totalAdherents: 0, totalBureauAde: 0 },
}) {
    const [onglet, setOnglet] = useState('clubs');
    const [recherche, setRecherche] = useState('');
    const [filtreStatut, setFiltreStatut] = useState('TOUS');

    const clubsFiltres = clubs.filter((c) => {
        const q = recherche.toLowerCase();
        const matchTexte =
            c.nom.toLowerCase().includes(q) ||
            (c.sigle || '').toLowerCase().includes(q) ||
            (c.parrain || '').toLowerCase().includes(q);
        const matchStatut = filtreStatut === 'TOUS' || c.statut === filtreStatut;
        return matchTexte && matchStatut;
    });

    return (
        <AppLayout
            title="Clubs & Trombinoscopes"
            breadcrumbs={[
                { label: 'Navigation Générale' },
                { label: 'Clubs & Trombinoscopes' },
            ]}
        >
            <Head title="Clubs & Trombinoscopes — ENSET" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Clubs Étudiants & Trombinoscopes
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Découvrez les clubs de l’ENSET Mohammedia, leurs bureaux ainsi que le trombinoscope officiel de l’ADE
                        {mandatCourant ? ` (Mandat ${mandatCourant})` : ''}.
                    </p>
                </div>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Clubs actifs agréés</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.clubsActifs}</p>
                    </div>
                    <div
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                    >
                        <Award className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Adhésions validées ({mandatCourant || 'Mandat'})</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalAdherents}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Membres du Bureau ADE</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalBureauAde}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Onglets & Filtres */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
                    <button
                        type="button"
                        onClick={() => setOnglet('clubs')}
                        style={onglet === 'clubs' ? { backgroundColor: '#1E293B', color: '#FFFFFF' } : {}}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            onglet !== 'clubs' ? 'text-slate-600 hover:text-slate-900' : ''
                        }`}
                    >
                        Annuaire des Clubs ({clubs.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setOnglet('trombinoscope_ade')}
                        style={
                            onglet === 'trombinoscope_ade'
                                ? { backgroundColor: '#1E293B', color: '#FFFFFF' }
                                : {}
                        }
                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            onglet !== 'trombinoscope_ade' ? 'text-slate-600 hover:text-slate-900' : ''
                        }`}
                    >
                        Trombinoscope Bureau ADE ({bureauAde.length})
                    </button>
                </div>

                {onglet === 'clubs' && (
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <select
                            value={filtreStatut}
                            onChange={(e) => setFiltreStatut(e.target.value)}
                            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        >
                            <option value="TOUS">Tous les statuts</option>
                            <option value="ACTIF">Actifs uniquement</option>
                            <option value="SUSPENDU">Suspendus</option>
                            <option value="INACTIF">Inactifs</option>
                        </select>
                        <div className="relative flex-1 sm:w-64">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={recherche}
                                onChange={(e) => setRecherche(e.target.value)}
                                placeholder="Rechercher par nom, sigle, parrain..."
                                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* ONGLET 1 : ANNUAIRE DES CLUBS */}
            {onglet === 'clubs' && (
                clubsFiltres.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                        Aucun club ne correspond à votre recherche.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {clubsFiltres.map((c) => {
                            const badge = STATUT_STYLES[c.statut] || STATUT_STYLES.ACTIF;
                            return (
                                <div
                                    key={c.id}
                                    className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                                {c.sigle}
                                            </span>
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.classes}`}>
                                                {badge.label}
                                            </span>
                                        </div>

                                        <h3 className="text-base font-bold text-slate-900">{c.nom}</h3>
                                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                            {c.description || 'Aucune description renseignée.'}
                                        </p>

                                        <div className="space-y-1 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                                            <p><strong>Enseignant Parrain :</strong> {c.parrain}</p>
                                            <p><strong>Responsable bureau :</strong> {c.president}</p>
                                            <p><strong>Effectif :</strong> {c.membres} membre(s) actif(s)</p>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                                        <Link
                                            href={`/clubs/${c.id}`}
                                            style={{ backgroundColor: '#1E293B' }}
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold transition"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                            <span>Fiche & Trombinoscope</span>
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )
            )}

            {/* ONGLET 2 : TROMBINOSCOPE BUREAU ADE */}
            {onglet === 'trombinoscope_ade' && (
                bureauAde.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                        Aucun membre enregistré au bureau de l’ADE pour ce mandat.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {bureauAde.map((membre) => (
                            <div
                                key={membre.id}
                                className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm"
                            >
                                <div
                                    style={{ backgroundColor: '#1E293B' }}
                                    className="w-12 h-12 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0"
                                >
                                    {membre.initiales}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">{membre.nom}</p>
                                    <p
                                        style={{ color: '#E1A624' }}
                                        className="text-xs font-semibold mt-0.5"
                                    >
                                        {membre.poste}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">{membre.filiere}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}
        </AppLayout>
    );
}
