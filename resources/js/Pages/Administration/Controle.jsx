import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { ShieldCheck, Plus, CheckCircle2, Ban, Users } from 'lucide-react';

export default function Controle() {
    const [clubs, setClubs] = useState([
        {
            id: 1,
            nom: 'Club Robotique ENSET',
            categorie: 'Technique',
            parrain: 'Pr. A. Benmoussa',
            president: 'Youssef Berrada',
            membres: 42,
            bilansAJour: true,
            statut: 'Actif',
        },
        {
            id: 2,
            nom: 'Club Entrepreneuriat',
            categorie: 'Entrepreneuriat',
            parrain: 'Pr. M. Lahlou',
            president: 'Salma El Idrissi',
            membres: 36,
            bilansAJour: true,
            statut: 'Actif',
        },
        {
            id: 3,
            nom: 'Club Culturel & Arts',
            categorie: 'Culturel',
            parrain: 'Pr. S. Tazi',
            president: 'Mehdi Benjelloun',
            membres: 28,
            bilansAJour: false,
            statut: 'Suspendu',
        },
        {
            id: 4,
            nom: 'Club Sportif ENSET',
            categorie: 'Sportif',
            parrain: 'Pr. K. Mansouri',
            president: 'Omar Chraibi',
            membres: 55,
            bilansAJour: true,
            statut: 'Actif',
        },
    ]);

    const [nouveauNom, setNouveauNom] = useState('');
    const [nouvelleCategorie, setNouvelleCategorie] = useState('Technique');
    const [nouveauParrain, setNouveauParrain] = useState('');
    const [nouveauPresident, setNouveauPresident] = useState('');

    const creerClub = (e) => {
        e.preventDefault();
        if (!nouveauNom.trim() || !nouveauParrain.trim()) return;

        setClubs([
            ...clubs,
            {
                id: Date.now(),
                nom: nouveauNom,
                categorie: nouvelleCategorie,
                parrain: nouveauParrain,
                president: nouveauPresident || 'À désigner',
                membres: 1,
                bilansAJour: true,
                statut: 'Actif',
            },
        ]);
        setNouveauNom('');
        setNouveauParrain('');
        setNouveauPresident('');
    };

    const basculerStatut = (id) => {
        setClubs(
            clubs.map((c) =>
                c.id === id
                    ? { ...c, statut: c.statut === 'Actif' ? 'Suspendu' : 'Actif' }
                    : c
            )
        );
    };

    return (
        <AppLayout
            title="Contrôle des Clubs"
            breadcrumbs={[
                { label: 'Espace Administration', href: '/administration/salles' },
                { label: 'Contrôle des Clubs' },
            ]}
        >
            <Head title="Contrôle des Clubs — Administration" />

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Gouvernance & Contrôle des Clubs ENSET
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Supervisez l’agrément annuel des clubs, le respect des bilans et l’affectation des parrains.
                </p>
            </div>

            {/* Formulaire d'agrément d'un nouveau club */}
            <form
                onSubmit={creerClub}
                className="bg-white rounded-xl border border-slate-200 p-5 mb-6"
            >
                <h2 className="text-sm font-bold text-slate-900 mb-3">
                    Enregistrer un nouveau club agréé
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <input
                        type="text"
                        value={nouveauNom}
                        onChange={(e) => setNouveauNom(e.target.value)}
                        placeholder="Nom du club *"
                        required
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <select
                        value={nouvelleCategorie}
                        onChange={(e) => setNouvelleCategorie(e.target.value)}
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                        <option>Technique</option>
                        <option>Culturel</option>
                        <option>Sportif</option>
                        <option>Entrepreneuriat</option>
                        <option>Social / Humanitaire</option>
                    </select>
                    <input
                        type="text"
                        value={nouveauParrain}
                        onChange={(e) => setNouveauParrain(e.target.value)}
                        placeholder="Enseignant Parrain *"
                        required
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <input
                        type="text"
                        value={nouveauPresident}
                        onChange={(e) => setNouveauPresident(e.target.value)}
                        placeholder="Président étudiant"
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <button
                        type="submit"
                        style={{ backgroundColor: '#E1A624' }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Créer</span>
                    </button>
                </div>
            </form>

            {/* Tableau de contrôle des clubs */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-blue-600" />
                        <h2 className="text-base font-bold text-slate-900">
                            Registre officiel des clubs ({clubs.length})
                        </h2>
                    </div>
                    <span className="text-xs text-slate-500">
                        Année universitaire 2026/2027
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                <th className="py-3 px-5">Club</th>
                                <th className="py-3 px-5">Parrain</th>
                                <th className="py-3 px-5">Président</th>
                                <th className="py-3 px-5">Effectif</th>
                                <th className="py-3 px-5">Bilans</th>
                                <th className="py-3 px-5">Statut</th>
                                <th className="py-3 px-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {clubs.map((c) => (
                                <tr key={c.id} className="hover:bg-slate-50/80">
                                    <td className="py-3.5 px-5">
                                        <p className="font-bold text-slate-900">{c.nom}</p>
                                        <span className="text-xs text-slate-400">{c.categorie}</span>
                                    </td>
                                    <td className="py-3.5 px-5 text-slate-700">{c.parrain}</td>
                                    <td className="py-3.5 px-5 text-slate-600">{c.president}</td>
                                    <td className="py-3.5 px-5 text-slate-600">
                                        <span className="inline-flex items-center gap-1">
                                            <Users className="w-3.5 h-3.5 text-slate-400" />
                                            {c.membres}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-5">
                                        {c.bilansAJour ? (
                                            <span className="text-xs font-medium text-emerald-700">
                                                À jour ✓
                                            </span>
                                        ) : (
                                            <span className="text-xs font-medium text-amber-700">
                                                En retard
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-5">
                                        {c.statut === 'Actif' ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                                <CheckCircle2 className="w-3 h-3" /> Actif
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                                                <Ban className="w-3 h-3" /> Suspendu
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-5 text-right">
                                        <button
                                            type="button"
                                            onClick={() => basculerStatut(c.id)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                                                c.statut === 'Actif'
                                                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                            }`}
                                        >
                                            {c.statut === 'Actif' ? 'Suspendre' : 'Réactiver'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}