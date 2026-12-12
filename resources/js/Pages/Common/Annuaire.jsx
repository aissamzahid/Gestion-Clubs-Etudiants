import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Users, Award, Search, Eye, ShieldCheck } from 'lucide-react';

export default function Annuaire() {
    const [onglet, setOnglet] = useState('clubs'); // 'clubs' ou 'trombinoscope_ade'
    const [recherche, setRecherche] = useState('');

    const clubs = [
        {
            id: 1,
            nom: 'Club Robotique ENSET',
            categorie: 'Technique',
            parrain: 'Pr. A. Benmoussa',
            president: 'Youssef Berrada',
            membres: 42,
            description:
                'Conception de robots autonomes, systèmes embarqués, ateliers ROS2 et compétitions nationales.',
            statut: 'Actif',
        },
        {
            id: 2,
            nom: 'Club Entrepreneuriat',
            categorie: 'Entrepreneuriat',
            parrain: 'Pr. M. Lahlou',
            president: 'Salma El Idrissi',
            membres: 36,
            description:
                'Initiation à la création de startups, hackathons business, conférences et rencontres avec des entrepreneurs.',
            statut: 'Actif',
        },
        {
            id: 3,
            nom: 'Club Culturel & Arts',
            categorie: 'Culturel',
            parrain: 'Pr. S. Tazi',
            president: 'Mehdi Benjelloun',
            membres: 28,
            description:
                'Théâtre, musique, photographie, événements culturels et valorisation des talents étudiants.',
            statut: 'Actif',
        },
        {
            id: 4,
            nom: 'Club Sportif ENSET',
            categorie: 'Sportif',
            parrain: 'Pr. K. Mansouri',
            president: 'Omar Chraibi',
            membres: 55,
            description:
                'Organisation des tournois inter-filières (futsal, basketball, athlétisme) et participation universitaire.',
            statut: 'Actif',
        },
    ];

    const bureauAde = [
        { id: 1, nom: 'Hamza El Amrani', poste: 'Président de l’ADE', filiere: 'Génie Logiciel (GL)', initiales: 'HE' },
        { id: 2, nom: 'Zineb Kabbaj', poste: 'Vice-Présidente', filiere: 'Génie Électrique (GE)', initiales: 'ZK' },
        { id: 3, nom: 'Ayman Berrada', poste: 'Secrétaire Général', filiere: 'Génie Industriel (GI)', initiales: 'AB' },
        { id: 4, nom: 'Nour El Houda', poste: 'Trésorière', filiere: 'Génie Mécanique (GM)', initiales: 'NE' },
        { id: 5, nom: 'Tarik Mansouri', poste: 'Responsable Coordination Clubs', filiere: 'BDCC', initiales: 'TM' },
        { id: 6, nom: 'Ines Bennani', poste: 'Responsable Communication', filiere: 'Génie Logiciel (GL)', initiales: 'IB' },
    ];

    const clubsFiltres = clubs.filter(
        (c) =>
            c.nom.toLowerCase().includes(recherche.toLowerCase()) ||
            c.categorie.toLowerCase().includes(recherche.toLowerCase())
    );

    return (
        <AppLayout
            title="Clubs & Trombinoscopes"
            breadcrumbs={[
                { label: 'Navigation Générale' },
                { label: 'Clubs & Trombinoscopes' },
            ]}
        >
            <Head title="Clubs & Trombinoscopes — ENSET" />

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Clubs Étudiants & Trombinoscopes
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Découvrez les clubs agréés de l’ENSET Mohammedia, leurs bureaux ainsi que le trombinoscope officiel de l’ADE.
                </p>
            </div>

            {/* 3 Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Clubs actifs agréés</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{clubs.length}</p>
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
                        <p className="text-xs text-slate-500">Étudiants adhérents</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">161</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-500">Membres du Bureau ADE</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{bureauAde.length}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Onglets : Annuaire des Clubs / Trombinoscope ADE */}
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
                    <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={recherche}
                            onChange={(e) => setRecherche(e.target.value)}
                            placeholder="Rechercher un club..."
                            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                    </div>
                )}
            </div>

            {/* CONTENU ONGLET 1 : ANNUAIRE DES CLUBS */}
            {onglet === 'clubs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {clubsFiltres.map((c) => (
                        <div
                            key={c.id}
                            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                        {c.categorie}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                        {c.statut}
                                    </span>
                                </div>

                                <h3 className="text-base font-bold text-slate-900">{c.nom}</h3>
                                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                    {c.description}
                                </p>

                                <div className="space-y-1 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                                    <p><strong>Enseignant Parrain :</strong> {c.parrain}</p>
                                    <p><strong>Président étudiant :</strong> {c.president}</p>
                                    <p><strong>Effectif :</strong> {c.membres} membres actifs</p>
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
                    ))}
                </div>
            )}

            {/* CONTENU ONGLET 2 : TROMBINOSCOPE BUREAU ADE */}
            {onglet === 'trombinoscope_ade' && (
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
            )}
        </AppLayout>
    );
}