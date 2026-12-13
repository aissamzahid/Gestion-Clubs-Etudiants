import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Modal from '@/Components/Modal';
import { KeyRound, ShieldCheck, Plus, Save, Users } from 'lucide-react';

export default function RolesPermissions({ roles = [], permissions = [] }) {
    const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id || null);
    const [roleModal, setRoleModal] = useState(false);
    const [permModal, setPermModal] = useState(false);

    // Copie locale des permissions cochées par rôle pour édition fluide
    const [rolePermsMap, setRolePermsMap] = useState(() => {
        const map = {};
        roles.forEach((r) => {
            map[r.id] = new Set(r.permission_ids || []);
        });
        return map;
    });

    const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

    const roleForm = useForm({
        code: '',
        libelle: '',
        description: '',
    });

    const permForm = useForm({
        code: '',
        module: 'AUTH',
        description: '',
    });

    const groupedPermissions = permissions.reduce((acc, p) => {
        if (!acc[p.module]) acc[p.module] = [];
        acc[p.module].push(p);
        return acc;
    }, {});

    const togglePermission = (roleId, permId) => {
        setRolePermsMap((prev) => {
            const next = { ...prev };
            const currentSet = new Set(next[roleId] || []);
            if (currentSet.has(permId)) {
                currentSet.delete(permId);
            } else {
                currentSet.add(permId);
            }
            next[roleId] = currentSet;
            return next;
        });
    };

    const saveRolePermissions = () => {
        if (!selectedRole) return;
        const permissionIds = Array.from(rolePermsMap[selectedRole.id] || []);
        router.put(
            route('admin.roles.sync', selectedRole.id),
            { permission_ids: permissionIds },
            { preserveScroll: true }
        );
    };

    const createRole = (e) => {
        e.preventDefault();
        roleForm.post(route('admin.roles.store'), {
            preserveScroll: true,
            onSuccess: () => {
                roleForm.reset();
                setRoleModal(false);
            },
        });
    };

    const createPermission = (e) => {
        e.preventDefault();
        permForm.post(route('admin.permissions.store'), {
            preserveScroll: true,
            onSuccess: () => {
                permForm.reset();
                setPermModal(false);
            },
        });
    };

    const currentSet = selectedRole ? rolePermsMap[selectedRole.id] || new Set() : new Set();

    return (
        <AppLayout
            title="Rôles & Permissions (RBAC)"
            breadcrumbs={[
                { label: 'Administration', href: '/admin/utilisateurs' },
                { label: 'Rôles & Permissions' },
            ]}
        >
            <Head title="Rôles & Permissions — Administration" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Matrice Rôles & Permissions (RBAC)
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Configurez les droits d'accès par rôle selon la politique de sécurité ENSET.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setRoleModal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Nouveau rôle
                    </button>
                    <button
                        type="button"
                        onClick={() => setPermModal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Nouvelle permission
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Liste des rôles */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 h-fit">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2 mb-2">
                        Rôles du système ({roles.length})
                    </h2>
                    {roles.map((r) => {
                        const isSelected = selectedRole?.id === r.id;
                        const count = (rolePermsMap[r.id] || new Set()).size;
                        return (
                            <button
                                key={r.id}
                                type="button"
                                onClick={() => setSelectedRoleId(r.id)}
                                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                                    isSelected
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-slate-50/60 hover:bg-slate-100 border-slate-200 text-slate-800'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold">{r.code}</span>
                                    <span
                                        className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ${
                                            isSelected ? 'bg-amber-400/20 text-amber-300' : 'bg-white text-slate-600 border border-slate-200'
                                        }`}
                                    >
                                        <Users className="w-3 h-3" />
                                        {r.utilisateurs_count}
                                    </span>
                                </div>
                                <p className={`text-xs mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                                    {r.libelle}
                                </p>
                                <p className={`text-[11px] mt-1 ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}>
                                    {count} permission(s)
                                </p>
                            </button>
                        );
                    })}
                </div>

                {/* Éditeur de permissions pour le rôle sélectionné */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
                    {selectedRole ? (
                        <>
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-5 h-5 text-amber-600" />
                                        <h2 className="text-lg font-bold text-slate-900">
                                            {selectedRole.libelle}
                                        </h2>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {selectedRole.description}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={saveRolePermissions}
                                    style={{ backgroundColor: '#1E293B' }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold transition cursor-pointer shrink-0"
                                >
                                    <Save className="w-4 h-4" />
                                    Enregistrer les droits
                                </button>
                            </div>

                            <div className="space-y-5">
                                {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
                                    <div key={moduleName} className="rounded-xl border border-slate-200 p-4">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                            <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                                            Module {moduleName}
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {perms.map((p) => {
                                                const checked = currentSet.has(p.id);
                                                return (
                                                    <label
                                                        key={p.id}
                                                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                                                            checked
                                                                ? 'bg-blue-50/50 border-blue-200'
                                                                : 'bg-white border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => togglePermission(selectedRole.id, p.id)}
                                                            className="mt-0.5 rounded border-slate-300 text-blue-600"
                                                        />
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-800">{p.code}</p>
                                                            <p className="text-[11px] text-slate-500 mt-0.5">
                                                                {p.description}
                                                            </p>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : null}
                </div>
            </div>

            {/* Modale Nouveau Rôle */}
            <Modal show={roleModal} onClose={() => setRoleModal(false)} title="Créer un nouveau rôle">
                <form onSubmit={createRole} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Code (MAJUSCULES_UNDERSCORE)
                        </label>
                        <input
                            type="text"
                            value={roleForm.data.code}
                            onChange={(e) => roleForm.setData('code', e.target.value.toUpperCase())}
                            placeholder="EX: CHARGE_COMMUNICATION"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            required
                        />
                        {roleForm.errors.code && (
                            <p className="mt-1 text-xs text-rose-600">{roleForm.errors.code}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Libellé</label>
                        <input
                            type="text"
                            value={roleForm.data.libelle}
                            onChange={(e) => roleForm.setData('libelle', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                        <textarea
                            rows="3"
                            value={roleForm.data.description}
                            onChange={(e) => roleForm.setData('description', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                    </div>
                    <div className="pt-2 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setRoleModal(false)}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={roleForm.processing}
                            className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
                        >
                            Créer
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modale Nouvelle Permission */}
            <Modal show={permModal} onClose={() => setPermModal(false)} title="Créer une permission">
                <form onSubmit={createPermission} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Code (ex: documents.export)
                        </label>
                        <input
                            type="text"
                            value={permForm.data.code}
                            onChange={(e) => permForm.setData('code', e.target.value.toLowerCase())}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            required
                        />
                        {permForm.errors.code && (
                            <p className="mt-1 text-xs text-rose-600">{permForm.errors.code}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Module</label>
                        <input
                            type="text"
                            value={permForm.data.module}
                            onChange={(e) => permForm.setData('module', e.target.value.toUpperCase())}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                        <input
                            type="text"
                            value={permForm.data.description}
                            onChange={(e) => permForm.setData('description', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                    </div>
                    <div className="pt-2 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setPermModal(false)}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={permForm.processing}
                            className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
                        >
                            Créer
                        </button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
