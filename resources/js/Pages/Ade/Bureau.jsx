import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Users, Plus, Trash2, Award } from 'lucide-react';

export default function Bureau() {
    const [membresAde, setMembresAde] = useState([
        { id: 1, nom: 'Hamza El Idrissi', poste: 'Président ADE', commission: 'Coordination Générale', filiere: '3ème année GL' },
        { id: 2, nom: 'Nadia Bennani', poste: 'Vice-Présidente', commission: 'Relations Clubs', filiere: '3ème année IISE' },
        { id: 3, nom: 'Oussama Tazi', poste: 'Trésorier ADE', commission: 'Budget & Subventions', filiere: '2ème année GE' },
        { id: 4, nom: 'Zineb Chraibi', poste: 'Secrétaire Générale', commission: 'Administration & PV', filiere: '2ème année BDCC' },
        { id: 5, nom: 'Anas Lahlou', poste: 'Responsable Logistique', commission: 'Matériel & Salles', filiere: '2ème année GM' },
    ]);

    const [nom, setNom] = useState('');
    const [poste, setPoste] = useState('');
    const [commission, setCommission] = useState('Événementiel');
    const [filiere, setFiliere] = useState('');

    const ajouterMembre = (e) => {
        e.preventDefault();
        if (!nom.trim() || !poste.trim()) return;

        setMembresAde([
            ...membresAde,
            {
                id: Date.now(),
                nom,
                poste,
                commission,
                filiere: filiere || '2ème année Ingénieur',
            },
        ]);
        setNom('');
        setPoste('');
        setFiliere('');
    };

    const supprimerMembre = (id) => {
        setMembresAde(membresAde.filter((m) => m.id !== id));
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

            {/* En-tête */}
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
                            Mandat 2026/2027 • Organe fédérateur des clubs de l’ENSET Mohammedia
                        </p>
                    </div>
                </div>

                <span
                    style={{ backgroundColor: '#E1A624' }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-white self-start sm:self-center"
                >
                    <Award className="w-3.5 h-3.5" /> {membresAde.length} membres élus
                </span>
            </div>

            {/* Formulaire d'ajout rapide d'un membre au bureau ADE */}
            <form
                onSubmit={ajouterMembre}
                className="bg-white rounded-xl border border-slate-200 p-5 mb-6"
            >
                <h2 className="text-sm font-bold text-slate-900 mb-3">
                    Ajouter un responsable au bureau ADE
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                        type="text"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        placeholder="Nom complet *"
                        required
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <input
                        type="text"
                        value={poste}
                        onChange={(e) => setPoste(e.target.value)}
                        placeholder="Poste (ex: Resp. Com) *"
                        required
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                    <select
                        value={commission}
                        onChange={(e) => setCommission(e.target.value)}
                        className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                        <option>Événementiel</option>
                        <option>Relations Clubs</option>
                        <option>Matériel & Salles</option>
                        <option>Budget & Subventions</option>
                        <option>Communication</option>
                    </select>
                    <button
                        type="submit"
                        style={{ backgroundColor: '#E1A624' }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Ajouter</span>
                    </button>
                </div>
            </form>

            {/* Tableau des membres du bureau ADE */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">
                        Composition du Bureau Exécutif ADE
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                <th className="py-3 px-5">Membre</th>
                                <th className="py-3 px-5">Poste</th>
                                <th className="py-3 px-5">Commission</th>
                                <th className="py-3 px-5">Filière</th>
                                <th className="py-3 px-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {membresAde.map((m) => (
                                <tr key={m.id} className="hover:bg-slate-50/80">
                                    <td className="py-3.5 px-5 font-medium text-slate-900">
                                        {m.nom}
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
                                    <td className="py-3.5 px-5 text-slate-600">{m.commission}</td>
                                    <td className="py-3.5 px-5 text-slate-500">{m.filiere}</td>
                                    <td className="py-3.5 px-5 text-right">
                                        <button
                                            onClick={() => supprimerMembre(m.id)}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                            title="Retirer du bureau"
                                        >
                                            <Trash2 className="w-4 h-4" />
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