import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Modal from '@/Components/Modal';
import { ShieldCheck, Plus, CheckCircle2, Ban, Users, Edit3, Calendar, Award, UserCheck } from 'lucide-react';

const STATUT_BADGES = {
    ACTIF: { label: 'Actif', classes: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
    SUSPENDU: { label: 'Suspendu', classes: 'bg-rose-50 text-rose-700', icon: Ban },
    INACTIF: { label: 'Inactif', classes: 'bg-slate-200 text-slate-700', icon: Ban },
};

export default function Controle({
    clubs = [],
    parrains = [],
    mandats = [],
    postes = [],
    mandatCourant = null,
}) {
    const { auth } = usePage().props;
    const userPerms = auth?.user?.permissions || [];
    const roleCode = auth?.user?.role?.code;
    const peutEditer = roleCode === 'ADMIN' || userPerms.includes('clubs.crud');

    const [onglet, setOnglet] = useState('clubs'); // 'clubs' | 'mandats' | 'referentiel'

    // Formulaire nouveau club
    const [nouveauNom, setNouveauNom] = useState('');
    const [nouveauSigle, setNouveauSigle] = useState('');
    const [nouveauParrainId, setNouveauParrainId] = useState(parrains[0]?.id || '');
    const [nouvelEmail, setNouvelEmail] = useState('');
    const [nouvelleDescription, setNouvelleDescription] = useState('');

    // Modale modification club
    const [clubEdit, setClubEdit] = useState(null);

    // Formulaire nouveau mandat
    const [mandatLibelle, setMandatLibelle] = useState('');
    const [mandatDebut, setMandatDebut] = useState('');
    const [mandatFin, setMandatFin] = useState('');
    const [mandatCourantCheck, setMandatCourantCheck] = useState(false);

    // Formulaire nouveau poste & nouveau parrain
    const [posteCode, setPosteCode] = useState('');
    const [posteLibelle, setPosteLibelle] = useState('');
    const [posteNiveau, setPosteNiveau] = useState(7);
    const [postePortee, setPostePortee] = useState('CLUB');

    const [parrainNom, setParrainNom] = useState('');
    const [parrainPrenom, setParrainPrenom] = useState('');
    const [parrainEmail, setParrainEmail] = useState('');
    const [parrainDept, setParrainDept] = useState('');
    const [parrainType, setParrainType] = useState('PARRAIN');

    const creerClub = (e) => {
        e.preventDefault();
        if (!nouveauNom.trim() || !nouveauSigle.trim() || !nouveauParrainId) return;

        router.post(
            '/administration/clubs',
            {
                nom: nouveauNom,
                sigle: nouveauSigle,
                marraine_parrain_id: Number(nouveauParrainId),
                email_contact: nouvelEmail || null,
                description: nouvelleDescription || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNouveauNom('');
                    setNouveauSigle('');
                    setNouvelEmail('');
                    setNouvelleDescription('');
                },
            }
        );
    };

    const sauvegarderClubEdit = (e) => {
        e.preventDefault();
        if (!clubEdit) return;

        router.patch(
            `/administration/clubs/${clubEdit.id}`,
            {
                nom: clubEdit.nom,
                sigle: clubEdit.sigle,
                marraine_parrain_id: Number(clubEdit.marraine_parrain_id),
                email_contact: clubEdit.email_contact || null,
                description: clubEdit.description || null,
                statut: clubEdit.statut,
            },
            {
                preserveScroll: true,
                onSuccess: () => setClubEdit(null),
            }
        );
    };

    const changerStatutClub = (clubId, statut) => {
        router.patch(`/administration/clubs/${clubId}/statut`, { statut }, { preserveScroll: true });
    };

    const creerMandat = (e) => {
        e.preventDefault();
        router.post(
            '/administration/mandats',
            {
                libelle: mandatLibelle,
                date_debut: mandatDebut,
                date_fin: mandatFin,
                est_courant: mandatCourantCheck,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setMandatLibelle('');
                    setMandatDebut('');
                    setMandatFin('');
                    setMandatCourantCheck(false);
                },
            }
        );
    };

    const activerMandat = (mandatId) => {
        router.post(`/administration/mandats/${mandatId}/activer`, {}, { preserveScroll: true });
    };

    const creerPoste = (e) => {
        e.preventDefault();
        router.post(
            '/administration/postes',
            {
                code: posteCode,
                libelle: posteLibelle,
                niveau_hierarchique: Number(posteNiveau),
                portee: postePortee,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setPosteCode('');
                    setPosteLibelle('');
                },
            }
        );
    };

    const creerParrain = (e) => {
        e.preventDefault();
        router.post(
            '/administration/parrains',
            {
                nom: parrainNom,
                prenom: parrainPrenom,
                email: parrainEmail,
                departement: parrainDept,
                type_encadrant: parrainType,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setParrainNom('');
                    setParrainPrenom('');
                    setParrainEmail('');
                    setParrainDept('');
                },
            }
        );
    };

    return (
        <AppLayout
            title="Contrôle & Gestion des Clubs"
            breadcrumbs={[
                { label: 'Espace Administration', href: '/administration/salles' },
                { label: 'Contrôle des Clubs' },
            ]}
        >
            <Head title="Contrôle des Clubs — Administration" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Gouvernance & Gestion des Clubs ENSET
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Créez, modifiez ou suspendez les clubs agréés, gérez les mandats universitaires et les encadrants
                    {mandatCourant ? ` (Mandat courant : ${mandatCourant})` : ''}.
                </p>
            </div>

            {/* Onglets */}
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 mb-6">
                <button
                    type="button"
                    onClick={() => setOnglet('clubs')}
                    style={onglet === 'clubs' ? { backgroundColor: '#1E293B', color: '#FFFFFF' } : {}}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        onglet !== 'clubs' ? 'text-slate-600 hover:text-slate-900' : ''
                    }`}
                >
                    Registre des Clubs ({clubs.length})
                </button>
                <button
                    type="button"
                    onClick={() => setOnglet('mandats')}
                    style={onglet === 'mandats' ? { backgroundColor: '#1E293B', color: '#FFFFFF' } : {}}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        onglet !== 'mandats' ? 'text-slate-600 hover:text-slate-900' : ''
                    }`}
                >
                    Mandats Universitaires ({mandats.length})
                </button>
                <button
                    type="button"
                    onClick={() => setOnglet('referentiel')}
                    style={onglet === 'referentiel' ? { backgroundColor: '#1E293B', color: '#FFFFFF' } : {}}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        onglet !== 'referentiel' ? 'text-slate-600 hover:text-slate-900' : ''
                    }`}
                >
                    Parrains & Fonctions ({parrains.length} / {postes.length})
                </button>
            </div>

            {/* ONGLET 1 : CLUBS */}
            {onglet === 'clubs' && (
                <>
                    {peutEditer && (
                        <form onSubmit={creerClub} className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
                            <h2 className="text-sm font-bold text-slate-900 mb-3">
                                Créer et agréer un nouveau club
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-3">
                                <input
                                    type="text"
                                    value={nouveauNom}
                                    onChange={(e) => setNouveauNom(e.target.value)}
                                    placeholder="Nom du club *"
                                    required
                                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                />
                                <input
                                    type="text"
                                    value={nouveauSigle}
                                    onChange={(e) => setNouveauSigle(e.target.value)}
                                    placeholder="Sigle (ex: ENSET-AI) *"
                                    required
                                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                />
                                <select
                                    value={nouveauParrainId}
                                    onChange={(e) => setNouveauParrainId(e.target.value)}
                                    required
                                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                                >
                                    {parrains.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nom_complet} ({p.type_encadrant})
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="email"
                                    value={nouvelEmail}
                                    onChange={(e) => setNouvelEmail(e.target.value)}
                                    placeholder="Email de contact"
                                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <input
                                    type="text"
                                    value={nouvelleDescription}
                                    onChange={(e) => setNouvelleDescription(e.target.value)}
                                    placeholder="Description et mission du club"
                                    className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                />
                                <button
                                    type="submit"
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Créer le club</span>
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-blue-600" />
                                <h2 className="text-base font-bold text-slate-900">
                                    Registre officiel des clubs ({clubs.length})
                                </h2>
                            </div>
                            <span className="text-xs text-slate-500">Mandat {mandatCourant || '—'}</span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                        <th className="py-3 px-5">Club</th>
                                        <th className="py-3 px-5">Parrain / Marraine</th>
                                        <th className="py-3 px-5">Responsable bureau</th>
                                        <th className="py-3 px-5">Adhérents</th>
                                        <th className="py-3 px-5">Statut</th>
                                        {peutEditer && <th className="py-3 px-5 text-right">Actions</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {clubs.map((c) => {
                                        const badge = STATUT_BADGES[c.statut] || STATUT_BADGES.ACTIF;
                                        const Icon = badge.icon;
                                        return (
                                            <tr key={c.id} className="hover:bg-slate-50/80">
                                                <td className="py-3.5 px-5">
                                                    <p className="font-bold text-slate-900">{c.nom}</p>
                                                    <span className="text-xs text-blue-600 font-semibold">{c.sigle}</span>
                                                </td>
                                                <td className="py-3.5 px-5 text-slate-700 text-xs">{c.parrain}</td>
                                                <td className="py-3.5 px-5 text-slate-600 text-xs">{c.president}</td>
                                                <td className="py-3.5 px-5 text-slate-600">
                                                    <span className="inline-flex items-center gap-1 text-xs">
                                                        <Users className="w-3.5 h-3.5 text-slate-400" />
                                                        {c.membres}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-5">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.classes}`}>
                                                        <Icon className="w-3 h-3" /> {badge.label}
                                                    </span>
                                                </td>
                                                {peutEditer && (
                                                    <td className="py-3.5 px-5 text-right space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setClubEdit({ ...c })}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
                                                        >
                                                            <Edit3 className="w-3 h-3" /> Modifier
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                changerStatutClub(
                                                                    c.id,
                                                                    c.statut === 'ACTIF' ? 'SUSPENDU' : 'ACTIF'
                                                                )
                                                            }
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                                                                c.statut === 'ACTIF'
                                                                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                                                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                                            }`}
                                                        >
                                                            {c.statut === 'ACTIF' ? 'Suspendre' : 'Activer'}
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* ONGLET 2 : MANDATS */}
            {onglet === 'mandats' && (
                <div className="space-y-6">
                    {peutEditer && (
                        <form onSubmit={creerMandat} className="bg-white rounded-xl border border-slate-200 p-5">
                            <h2 className="text-sm font-bold text-slate-900 mb-3">
                                Créer un nouveau mandat universitaire
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                                <div>
                                    <label className="block text-xs text-slate-600 mb-1">Libellé *</label>
                                    <input
                                        type="text"
                                        value={mandatLibelle}
                                        onChange={(e) => setMandatLibelle(e.target.value)}
                                        placeholder="Ex: 2027-2028"
                                        required
                                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-600 mb-1">Date début *</label>
                                    <input
                                        type="date"
                                        value={mandatDebut}
                                        onChange={(e) => setMandatDebut(e.target.value)}
                                        required
                                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-600 mb-1">Date fin *</label>
                                    <input
                                        type="date"
                                        value={mandatFin}
                                        onChange={(e) => setMandatFin(e.target.value)}
                                        required
                                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                                        <input
                                            type="checkbox"
                                            checked={mandatCourantCheck}
                                            onChange={(e) => setMandatCourantCheck(e.target.checked)}
                                            className="rounded border-slate-300"
                                        />
                                        Activer
                                    </label>
                                    <button
                                        type="submit"
                                        style={{ backgroundColor: '#E1A624' }}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                                    >
                                        <Plus className="w-4 h-4" /> Créer
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="p-5 border-b border-slate-200 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-600" />
                            <h2 className="text-base font-bold text-slate-900">Historique des Mandats</h2>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                                    <th className="py-3 px-5">Mandat</th>
                                    <th className="py-3 px-5">Période</th>
                                    <th className="py-3 px-5">Adhésions</th>
                                    <th className="py-3 px-5">Postes bureau</th>
                                    <th className="py-3 px-5">Statut</th>
                                    {peutEditer && <th className="py-3 px-5 text-right">Action</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {mandats.map((m) => (
                                    <tr key={m.id}>
                                        <td className="py-3 px-5 font-bold text-slate-900">{m.libelle}</td>
                                        <td className="py-3 px-5 text-xs text-slate-600">
                                            {m.date_debut} → {m.date_fin}
                                        </td>
                                        <td className="py-3 px-5 text-xs text-slate-600">{m.nb_adhesions}</td>
                                        <td className="py-3 px-5 text-xs text-slate-600">{m.nb_membres_bureau}</td>
                                        <td className="py-3 px-5">
                                            {m.est_courant ? (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                                    Mandat courant
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                                    Archivé
                                                </span>
                                            )}
                                        </td>
                                        {peutEditer && (
                                            <td className="py-3 px-5 text-right">
                                                {!m.est_courant && (
                                                    <button
                                                        type="button"
                                                        onClick={() => activerMandat(m.id)}
                                                        className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer"
                                                    >
                                                        Définir courant
                                                    </button>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ONGLET 3 : PARRAINS & POSTES */}
            {onglet === 'referentiel' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                        <div className="flex items-center gap-2">
                            <UserCheck className="w-4 h-4 text-blue-600" />
                            <h2 className="text-base font-bold text-slate-900">Marraines & Parrains ({parrains.length})</h2>
                        </div>
                        {peutEditer && (
                            <form onSubmit={creerParrain} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <input
                                    type="text"
                                    value={parrainPrenom}
                                    onChange={(e) => setParrainPrenom(e.target.value)}
                                    placeholder="Prénom *"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <input
                                    type="text"
                                    value={parrainNom}
                                    onChange={(e) => setParrainNom(e.target.value)}
                                    placeholder="Nom *"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <input
                                    type="email"
                                    value={parrainEmail}
                                    onChange={(e) => setParrainEmail(e.target.value)}
                                    placeholder="Email ENSET *"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <input
                                    type="text"
                                    value={parrainDept}
                                    onChange={(e) => setParrainDept(e.target.value)}
                                    placeholder="Département *"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <select
                                    value={parrainType}
                                    onChange={(e) => setParrainType(e.target.value)}
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                >
                                    <option value="PARRAIN">Parrain</option>
                                    <option value="MARRAINE">Marraine</option>
                                </select>
                                <button
                                    type="submit"
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold cursor-pointer"
                                >
                                    + Ajouter encadrant
                                </button>
                            </form>
                        )}
                        <div className="divide-y divide-slate-100 text-xs">
                            {parrains.map((p) => (
                                <div key={p.id} className="py-2.5 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-slate-900">{p.nom_complet}</p>
                                        <p className="text-slate-500">{p.departement} • {p.email}</p>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                                        {p.type_encadrant}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                        <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-amber-600" />
                            <h2 className="text-base font-bold text-slate-900">Fonctions / Postes ({postes.length})</h2>
                        </div>
                        {peutEditer && (
                            <form onSubmit={creerPoste} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <input
                                    type="text"
                                    value={posteCode}
                                    onChange={(e) => setPosteCode(e.target.value)}
                                    placeholder="Code (ex: RESP_SPONSOR) *"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <input
                                    type="text"
                                    value={posteLibelle}
                                    onChange={(e) => setPosteLibelle(e.target.value)}
                                    placeholder="Libellé *"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={posteNiveau}
                                    onChange={(e) => setPosteNiveau(e.target.value)}
                                    placeholder="Niveau"
                                    required
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                />
                                <select
                                    value={postePortee}
                                    onChange={(e) => setPostePortee(e.target.value)}
                                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                                >
                                    <option value="CLUB">CLUB</option>
                                    <option value="ADE">ADE</option>
                                    <option value="COMMUN">COMMUN</option>
                                </select>
                                <button
                                    type="submit"
                                    style={{ backgroundColor: '#E1A624' }}
                                    className="sm:col-span-2 px-3 py-1.5 rounded-lg text-white text-xs font-semibold cursor-pointer"
                                >
                                    + Ajouter une fonction
                                </button>
                            </form>
                        )}
                        <div className="divide-y divide-slate-100 text-xs">
                            {postes.map((p) => (
                                <div key={p.id} className="py-2.5 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-slate-900">{p.libelle}</p>
                                        <p className="text-slate-400">Code : {p.code} • Rang {p.niveau_hierarchique}</p>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">
                                        {p.portee}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* MODALE MODIFICATION CLUB */}
            <Modal show={Boolean(clubEdit)} onClose={() => setClubEdit(null)} maxWidth="lg">
                {clubEdit && (
                    <form onSubmit={sauvegarderClubEdit} className="p-6 space-y-4">
                        <h2 className="text-lg font-bold text-slate-900">
                            Modifier le club {clubEdit.sigle}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom</label>
                                <input
                                    type="text"
                                    value={clubEdit.nom}
                                    onChange={(e) => setClubEdit({ ...clubEdit, nom: e.target.value })}
                                    required
                                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Sigle</label>
                                <input
                                    type="text"
                                    value={clubEdit.sigle}
                                    onChange={(e) => setClubEdit({ ...clubEdit, sigle: e.target.value })}
                                    required
                                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Parrain / Marraine</label>
                                <select
                                    value={clubEdit.marraine_parrain_id}
                                    onChange={(e) => setClubEdit({ ...clubEdit, marraine_parrain_id: e.target.value })}
                                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                                >
                                    {parrains.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nom_complet}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Statut</label>
                                <select
                                    value={clubEdit.statut}
                                    onChange={(e) => setClubEdit({ ...clubEdit, statut: e.target.value })}
                                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                                >
                                    <option value="ACTIF">ACTIF</option>
                                    <option value="INACTIF">INACTIF</option>
                                    <option value="SUSPENDU">SUSPENDU</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Email de contact</label>
                            <input
                                type="email"
                                value={clubEdit.email_contact || ''}
                                onChange={(e) => setClubEdit({ ...clubEdit, email_contact: e.target.value })}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                            <textarea
                                rows={3}
                                value={clubEdit.description || ''}
                                onChange={(e) => setClubEdit({ ...clubEdit, description: e.target.value })}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setClubEdit(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                style={{ backgroundColor: '#E1A624' }}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                            >
                                Enregistrer
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </AppLayout>
    );
}
