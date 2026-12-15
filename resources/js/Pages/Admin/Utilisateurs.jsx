import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import CardKPI from '@/Components/CardKPI';
import Modal from '@/Components/Modal';
import {
    Users,
    UserCheck,
    UserX,
    ShieldCheck,
    Search,
    Plus,
    Pencil,
    Power,
    Trash2,
} from 'lucide-react';

export default function Utilisateurs({ users = [], roles = [], kpis = {}, filters = {}, bureau = {} }) {
    const { auth } = usePage().props;
    const currentUserId = auth?.user?.id;

    const [search, setSearch] = useState(filters.q || '');
    const [roleFilter, setRoleFilter] = useState(filters.role_id || '');
    const [statutFilter, setStatutFilter] = useState(filters.statut || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const form = useForm({
        prenom: '',
        nom: '',
        email: '',
        telephone: '',
        role_id: roles[0]?.id || '',
        password: '',
        est_actif: true,
        club_id: '',
        poste_id: '',
        mandat_id: bureau.mandat?.id ?? '',
        presidence_a_remplacer: null,
    });

    const roleBureau = roles.some((role) => role.code === 'BUREAU_CLUB' && String(role.id) === String(form.data.role_id));
    const posteChoisi = bureau.postes?.find((poste) => String(poste.id) === String(form.data.poste_id));
    const presidentActuel = posteChoisi?.code === 'PRES' ? bureau.presidents?.[form.data.club_id] : null;
    const transfert = presidentActuel && !(
        editingUser && String(presidentActuel.utilisateur_id) === String(editingUser.id)
    );

    const applyFilters = (e) => {
        if (e) e.preventDefault();
        router.get(
            route('admin.users.index'),
            {
                q: search || undefined,
                role_id: roleFilter || undefined,
                statut: statutFilter || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const openCreateModal = () => {
        setEditingUser(null);
        form.reset();
        form.clearErrors();
        form.setData({
            prenom: '',
            nom: '',
            email: '',
            telephone: '',
            role_id: roles.find((r) => r.code === 'ETUDIANT')?.id || roles[0]?.id || '',
            password: '',
            est_actif: true,
            club_id: '',
            poste_id: '',
            mandat_id: bureau.mandat?.id ?? '',
            presidence_a_remplacer: null,
        });
        setModalOpen(true);
    };

    const openEditModal = (u) => {
        const affectation = u.bureaux?.find((membre) => bureau.clubs?.some((club) => String(club.id) === String(membre.club_id)));
        setEditingUser(u);
        form.clearErrors();
        form.setData({
            prenom: u.prenom,
            nom: u.nom,
            email: u.email,
            telephone: u.telephone || '',
            role_id: u.role_id,
            password: '',
            est_actif: Boolean(u.est_actif),
            club_id: affectation?.club_id ?? '',
            poste_id: affectation?.poste_id ?? '',
            mandat_id: bureau.mandat?.id ?? '',
            presidence_a_remplacer: null,
        });
        setModalOpen(true);
    };

    const submitUser = (e) => {
        e.preventDefault();
        if (editingUser) {
            form.patch(route('admin.users.update', editingUser.id), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post(route('admin.users.store'), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const toggleStatus = (u) => {
        router.patch(route('admin.users.toggle', u.id), {}, { preserveScroll: true });
    };

    const deleteUser = (u) => {
        if (window.confirm(`Supprimer définitivement le compte de ${u.name} (${u.email}) ?`)) {
            router.delete(route('admin.users.destroy', u.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout
            title="Gestion des Utilisateurs"
            breadcrumbs={[
                { label: 'Administration', href: '/admin/utilisateurs' },
                { label: 'Comptes Utilisateurs' },
            ]}
        >
            <Head title="Gestion des Utilisateurs — Administration" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Comptes & Profils Utilisateurs
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Gérez les comptes, attribuez les rôles et contrôlez l'accès à la plateforme.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    style={{ backgroundColor: '#1E293B' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold transition cursor-pointer self-start"
                >
                    <Plus className="w-4 h-4" />
                    Nouvel utilisateur
                </button>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <CardKPI label="Total Comptes" value={kpis.total ?? users.length} icon={Users} />
                <CardKPI label="Comptes Actifs" value={kpis.actifs ?? 0} icon={UserCheck} />
                <CardKPI label="Comptes Désactivés" value={kpis.inactifs ?? 0} icon={UserX} />
                <CardKPI label="Rôles Configurés" value={kpis.roles_count ?? roles.length} icon={ShieldCheck} />
            </div>

            {/* Barre de filtres */}
            <form
                onSubmit={applyFilters}
                className="bg-white rounded-xl border border-slate-200 p-4 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
                <div className="relative sm:col-span-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Rechercher par nom, prénom ou email..."
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                >
                    <option value="">Tous les rôles</option>
                    {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                            {r.libelle}
                        </option>
                    ))}
                </select>

                <div className="flex gap-2">
                    <select
                        value={statutFilter}
                        onChange={(e) => setStatutFilter(e.target.value)}
                        className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                    >
                        <option value="">Tous statuts</option>
                        <option value="actif">Actifs</option>
                        <option value="inactif">Désactivés</option>
                    </select>

                    <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                    >
                        Filtrer
                    </button>
                </div>
            </form>

            {/* Tableau utilisateurs */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="py-3.5 px-5">Utilisateur</th>
                                <th className="py-3.5 px-5">Rôle</th>
                                <th className="py-3.5 px-5">Dernière connexion</th>
                                <th className="py-3.5 px-5">Statut</th>
                                <th className="py-3.5 px-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-500">
                                        Aucun utilisateur trouvé pour ces critères.
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50/60">
                                        <td className="py-3.5 px-5">
                                            <p className="font-semibold text-slate-900">{u.name}</p>
                                            <p className="text-xs text-slate-500">
                                                {u.email}
                                                {u.telephone ? ` · ${u.telephone}` : ''}
                                            </p>
                                        </td>
                                        <td className="py-3.5 px-5">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/70">
                                                {u.role?.code}
                                            </span>
                                            <p className="text-[11px] text-slate-500 mt-0.5">{u.role?.libelle}</p>
                                            {u.bureaux?.map((membre) => (
                                                <p key={membre.club_id} className="text-xs text-slate-700 mt-1">
                                                    {membre.club} · {membre.poste}
                                                </p>
                                            ))}
                                            {u.role?.code === 'BUREAU_CLUB' && !u.bureaux?.length && (
                                                <p className="text-xs text-amber-700 mt-1">Aucun club rattaché pour le mandat courant</p>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-5 text-xs text-slate-500">
                                            {u.derniere_connexion || 'Jamais connecté'}
                                        </td>
                                        <td className="py-3.5 px-5">
                                            {u.est_actif ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                                    Actif
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                                                    Désactivé
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-5">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(u)}
                                                    title="Modifier"
                                                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                {u.id !== currentUserId && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleStatus(u)}
                                                            title={u.est_actif ? 'Désactiver' : 'Activer'}
                                                            className={`p-2 rounded-lg cursor-pointer ${
                                                                u.est_actif
                                                                    ? 'text-amber-600 hover:bg-amber-50'
                                                                    : 'text-emerald-600 hover:bg-emerald-50'
                                                            }`}
                                                        >
                                                            <Power className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteUser(u)}
                                                            title="Supprimer"
                                                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modale Création / Édition */}
            <Modal
                show={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingUser ? `Modifier ${editingUser.name}` : 'Créer un compte utilisateur'}
            >
                <form onSubmit={submitUser} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Prénom</label>
                            <input
                                type="text"
                                value={form.data.prenom}
                                onChange={(e) => form.setData('prenom', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                required
                            />
                            {form.errors.prenom && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.prenom}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Nom</label>
                            <input
                                type="text"
                                value={form.data.nom}
                                onChange={(e) => form.setData('nom', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                required
                            />
                            {form.errors.nom && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.nom}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                required
                            />
                            {form.errors.email && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.email}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Téléphone</label>
                            <input
                                type="text"
                                value={form.data.telephone}
                                onChange={(e) => form.setData('telephone', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Rôle</label>
                            <select
                                value={form.data.role_id}
                                onChange={(e) => form.setData({ ...form.data, role_id: Number(e.target.value), presidence_a_remplacer: null })}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                                required
                            >
                                {roles.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.libelle} ({r.code})
                                    </option>
                                ))}
                            </select>
                            {form.errors.role_id && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.role_id}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                {editingUser ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}
                            </label>
                            <input
                                type="password"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                                required={!editingUser}
                            />
                            {form.errors.password && (
                                <p className="mt-1 text-xs text-rose-600">{form.errors.password}</p>
                            )}
                        </div>
                    </div>

                    {roleBureau && (
                        <fieldset className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                            <legend className="px-1 text-xs font-semibold text-slate-800">Affectation au bureau du club</legend>
                            <p className="text-xs text-slate-600 sm:col-span-2">
                                {bureau.mandat
                                    ? `Mandat ${bureau.mandat.libelle}. L’adhésion de l’étudiant au club doit être validée.`
                                    : 'Activez un mandat dans le contrôle administratif pour attribuer un poste.'}
                            </p>
                            <div>
                                <label htmlFor="bureau-club" className="mb-1 block text-xs font-medium text-slate-700">Club</label>
                                <select
                                    id="bureau-club"
                                    value={form.data.club_id}
                                    onChange={(e) => {
                                        const clubId = e.target.value;
                                        const affectation = editingUser?.bureaux?.find((membre) => String(membre.club_id) === clubId);
                                        form.setData({ ...form.data, club_id: clubId, poste_id: affectation?.poste_id ?? '', presidence_a_remplacer: null });
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                                    required
                                >
                                    <option value="">Sélectionner le club</option>
                                    {bureau.clubs?.map((club) => <option key={club.id} value={club.id}>{club.nom} ({club.sigle})</option>)}
                                </select>
                                {form.errors.club_id && <p className="mt-1 text-xs text-rose-600">{form.errors.club_id}</p>}
                            </div>
                            <div>
                                <label htmlFor="bureau-poste" className="mb-1 block text-xs font-medium text-slate-700">Poste</label>
                                <select
                                    id="bureau-poste"
                                    value={form.data.poste_id}
                                    onChange={(e) => form.setData({ ...form.data, poste_id: e.target.value, presidence_a_remplacer: null })}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                                    required
                                >
                                    <option value="">Sélectionner le poste</option>
                                    {bureau.postes?.map((poste) => <option key={poste.id} value={poste.id}>{poste.libelle}</option>)}
                                </select>
                                {form.errors.poste_id && <p className="mt-1 text-xs text-rose-600">{form.errors.poste_id}</p>}
                            </div>
                            {form.errors.mandat_id && <p className="text-xs text-rose-600 sm:col-span-2">{form.errors.mandat_id}</p>}
                            {transfert && (
                                <label className="flex items-center gap-2 text-xs text-amber-800 sm:col-span-2">
                                    <input
                                        type="checkbox"
                                        checked={form.data.presidence_a_remplacer === presidentActuel.id}
                                        onChange={(e) => form.setData('presidence_a_remplacer', e.target.checked ? presidentActuel.id : null)}
                                        className="rounded border-slate-300"
                                        required
                                    />
                                    <span>Confirmer le remplacement de {presidentActuel.nom} à la présidence de ce club</span>
                                </label>
                            )}
                        </fieldset>
                    )}

                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.data.est_actif}
                            onChange={(e) => form.setData('est_actif', e.target.checked)}
                            className="rounded border-slate-300"
                        />
                        <span>Compte actif (autorisé à se connecter)</span>
                    </label>

                    <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing || (roleBureau && !bureau.mandat)}
                            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                            {editingUser ? 'Enregistrer' : 'Créer le compte'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
