import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Users, Plus, Trash2, Award, History } from 'lucide-react';

export default function Bureau({
    mandatCourant = null,
    membresAde = [],
    historiqueMandats = [],
    postes = [],
    etudiantsDisponibles = [],
}) {
    const [etudiantId, setEtudiantId] = useState(etudiantsDisponibles[0]?.id || '');
    const [posteId, setPosteId] = useState(postes[0]?.id || '');

    const ajouterMembre = (e) => {
        e.preventDefault();
        if (!etudiantId || !posteId) return;

        router.post(
            '/ade/bureau',
            {
                etudiant_id: Number(etudiantId),
                poste_id: Number(posteId),
            },
            { preserveScroll: true }
        );
    };

    const supprimerMembre = (id) => {
        router.delete(`/ade/bureau/${id}`, { preserveScroll: true });
    };

    return (
        <AppLayout
            title="Bureau ADE"
            breadcrumbs={[
                { label: 'Espace ADE', href: '/ade/coordination' },
                { label: 'Bureau ADE' },
            ]}
        >
            <Head title="Bureau ADE — ENSET Mohammedia" />

            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div
                        style={{ backgroundColor: '#1E293B' }}
                        className="w-12 h-12 rounded-xl text-white font-bold text-base flex items-center justify-center"
                    >
                        ADE
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Bureau de l’Association des Étudiants (ADE)
                        </h1>
                        <p className="text-sm text-slate-500">
                            Mandat {mandatCourant || '—'} • Organe fédérateur des clubs de l’ENSET Mohammedia
                        </p>
                    </div>
                </div>

                <span
                    style={{ backgroundColor: '#E1A624' }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-white self-start sm:self-center"
                >
                    <Award className="w-3.5 h-3.5" /> {membresAde.length} membre(s) actif(s)
                </span>
            </div>

            {/* Formulaire d'ajout / mise à jour d'un membre du bureau ADE */}
            <form
                onSubmit={ajouterMembre}
                className="bg-white rounded-xl border border-slate-200 p-5 mb-6"
            >
                <h2 className="text-sm font-bold text-slate-900 mb-3">
                    Affecter ou mettre à jour un responsable au bureau ADE ({mandatCourant || 'Mandat courant'})
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                        value={etudiantId}
                        onChange={(e) => setEtudiantId(e.target.value)}
                        required
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                        {etudiantsDisponibles.map((et) => (
                            <option key={et.id} value={et.id}>
                                {et.nom}
                            </option>
                        ))}
                    </select>
                    <select
                        value={posteId}
                        onChange={(e) => setPosteId(e.target.value)}
                        required
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                        {postes.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.libelle}
                            </option>
                        ))}
                    </select>
                    <button
                        type="submit"
                        style={{ backgroundColor: '#E1A624' }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Enregistrer au bureau</span>
                    </button>
                </div>
            </form>

            {/* Tableau du bureau ADE courant */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div className="p-5 border-b border-slate-200 flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">
                        Composition du Bureau Exécutif ADE ({mandatCourant || '—'})
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                <th className="py-3 px-5">Membre</th>
                                <th className="py-3 px-5">Poste</th>
                                <th className="py-3 px-5">Filière</th>
                                <th className="py-3 px-5">Depuis</th>
                                <th className="py-3 px-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {membresAde.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                                        Aucun membre actif dans le bureau ADE pour ce mandat.
                                    </td>
                                </tr>
                            ) : (
                                membresAde.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-50/80">
                                        <td className="py-3.5 px-5">
                                            <p className="font-medium text-slate-900">{m.nom}</p>
                                            <p className="text-xs text-slate-400">{m.email}</p>
                                        </td>
                                        <td className="py-3.5 px-5">
                                            <span
                                                style={{
                                                    backgroundColor: 'rgba(225, 166, 36, 0.15)',
                                                    color: '#9c6f0e',
                                                }}
                                                className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                            >
                                                {m.poste}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-5 text-slate-500 text-xs">{m.filiere}</td>
                                        <td className="py-3.5 px-5 text-slate-500 text-xs">{m.date_debut}</td>
                                        <td className="py-3.5 px-5 text-right">
                                            <button
                                                type="button"
                                                onClick={() => supprimerMembre(m.id)}
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                title="Clôturer le mandat de ce membre"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Historique des mandats ADE */}
            {historiqueMandats.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <History className="w-4 h-4 text-amber-600" />
                        <h2 className="text-sm font-bold text-slate-900">
                            Historique des Mandats ADE ({historiqueMandats.length})
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {historiqueMandats.map((bloc) => (
                            <div key={bloc.mandat} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                                <div className="flex items-center justify-between mb-2.5">
                                    <span className="text-xs font-bold text-slate-900">Mandat {bloc.mandat}</span>
                                    {bloc.est_courant && (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                                            Courant
                                        </span>
                                    )}
                                </div>
                                <div className="space-y-1.5 text-xs">
                                    {bloc.membres.map((m) => (
                                        <div key={m.id} className="flex items-center justify-between">
                                            <span className="font-medium text-slate-800">{m.nom}</span>
                                            <span className="text-slate-500">
                                                {m.poste} ({m.periode})
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
