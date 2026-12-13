import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { ScrollText, Search } from 'lucide-react';

export default function JournalAudit({ logs = [], actions = [], filters = {} }) {
    const [search, setSearch] = useState(filters.q || '');
    const [action, setAction] = useState(filters.action || '');

    const applyFilters = (e) => {
        e.preventDefault();
        router.get(
            route('admin.audit.index'),
            {
                q: search || undefined,
                action: action || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const actionBadgeStyle = (act) => {
        if (act.includes('REFUSE') || act.includes('ECHOUEE') || act.includes('BLOQUEE') || act.includes('SUPPRIME')) {
            return 'bg-rose-50 text-rose-700 border-rose-200';
        }
        if (act.includes('REUSSIE') || act.includes('ACTIVE') || act.includes('CREE')) {
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        }
        if (act.includes('MODIFIE') || act.includes('DESACTIVE')) {
            return 'bg-amber-50 text-amber-800 border-amber-200';
        }
        return 'bg-slate-100 text-slate-700 border-slate-200';
    };

    return (
        <AppLayout
            title="Journal d'Audit"
            breadcrumbs={[
                { label: 'Administration', href: '/admin/utilisateurs' },
                { label: 'Journal d\'Audit' },
            ]}
        >
            <Head title="Journal d'Audit — Administration" />

            <div className="mb-6">
                <div className="flex items-center gap-2">
                    <ScrollText className="w-6 h-6 text-slate-700" />
                    <h1 className="text-2xl font-bold text-slate-900">
                        Journal d'Audit & Traçabilité Sécurité
                    </h1>
                </div>
                <p className="text-sm text-slate-500 mt-1">
                    Historique des connexions, déconnexions, modifications de rôles et tentatives d'accès refusées.
                </p>
            </div>

            <form
                onSubmit={applyFilters}
                className="bg-white rounded-xl border border-slate-200 p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
                <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Rechercher email, IP ou détails..."
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                </div>

                <select
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                >
                    <option value="">Toutes les actions</option>
                    {actions.map((act) => (
                        <option key={act} value={act}>
                            {act}
                        </option>
                    ))}
                </select>

                <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer sm:w-fit"
                >
                    Filtrer les logs
                </button>
            </form>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="py-3.5 px-5">Date</th>
                                <th className="py-3.5 px-5">Action</th>
                                <th className="py-3.5 px-5">Utilisateur</th>
                                <th className="py-3.5 px-5">Détails</th>
                                <th className="py-3.5 px-5">Adresse IP</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-500">
                                        Aucun événement d'audit enregistré.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/60">
                                        <td className="py-3 px-5 text-xs text-slate-500 whitespace-nowrap">
                                            {log.created_at}
                                        </td>
                                        <td className="py-3 px-5">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${actionBadgeStyle(
                                                    log.action
                                                )}`}
                                            >
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="py-3 px-5">
                                            {log.utilisateur ? (
                                                <div>
                                                    <p className="text-xs font-semibold text-slate-800">
                                                        {log.utilisateur.name}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {log.utilisateur.email} ({log.utilisateur.role})
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-slate-400">Système / Anonyme</span>
                                            )}
                                        </td>
                                        <td className="py-3 px-5 text-xs text-slate-600 max-w-md">
                                            {log.details}
                                        </td>
                                        <td className="py-3 px-5 text-xs font-mono text-slate-500">
                                            {log.adresse_ip || '—'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
