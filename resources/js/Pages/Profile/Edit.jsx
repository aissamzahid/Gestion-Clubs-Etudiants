import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { User, ShieldCheck, KeyRound, Clock, ScrollText } from 'lucide-react';

export default function Edit({ canEditOwnEmail, roleDetails, recentLogs = [] }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const profileForm = useForm({
        prenom: user?.prenom || '',
        nom: user?.nom || '',
        email: user?.email || '',
        telephone: user?.telephone || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.transform(({ email, ...informations }) => (
            canEditOwnEmail ? { ...informations, email } : informations
        ));
        profileForm.patch(route('profile.update'), { preserveScroll: true });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const initiales = (user?.name || 'U')
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    return (
        <AppLayout
            title="Mon Profil"
            breadcrumbs={[{ label: 'Mon Profil & Sécurité' }]}
        >
            <Head title="Mon Profil — ENSET" />

            {/* Carte d'en-tête profil */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6 flex flex-col sm:flex-row sm:items-center gap-5">
                <div
                    style={{ backgroundColor: '#1E293B' }}
                    className="w-20 h-20 rounded-2xl text-white font-bold text-2xl flex items-center justify-center shrink-0"
                >
                    {initiales}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-xl font-bold text-slate-900">
                            {user?.name}
                        </h1>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {roleDetails?.libelle || user?.role?.libelle}
                        </span>
                    </div>

                    <p className="text-sm text-slate-500 mt-1">{user?.email}</p>

                    {user?.derniere_connexion && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-slate-400 mt-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            Dernière connexion : {new Date(user.derniere_connexion).toLocaleString('fr-FR')}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Informations personnelles */}
                <form
                    onSubmit={submitProfile}
                    className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
                >
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <User className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Informations personnelles
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Prénom
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.prenom}
                                onChange={(e) => profileForm.setData('prenom', e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                required
                            />
                            {profileForm.errors.prenom && (
                                <p className="mt-1 text-xs text-rose-600">{profileForm.errors.prenom}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Nom
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.nom}
                                onChange={(e) => profileForm.setData('nom', e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                required
                            />
                            {profileForm.errors.nom && (
                                <p className="mt-1 text-xs text-rose-600">{profileForm.errors.nom}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="profile-email" className="block text-xs font-medium text-slate-700 mb-1">
                                Adresse e-mail
                            </label>
                            <input
                                id="profile-email"
                                type="email"
                                value={canEditOwnEmail ? profileForm.data.email : (user?.email || '')}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                readOnly={!canEditOwnEmail}
                                required={canEditOwnEmail}
                                aria-describedby={canEditOwnEmail ? undefined : 'profile-email-help'}
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 read-only:bg-slate-50"
                            />
                            {!canEditOwnEmail && (
                                <p id="profile-email-help" className="mt-1 text-xs text-slate-600">
                                    Adresse gérée par l’administrateur système.
                                </p>
                            )}
                            {profileForm.errors.email && (
                                <p className="mt-1 text-xs text-rose-600">{profileForm.errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Téléphone
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.telephone}
                                onChange={(e) => profileForm.setData('telephone', e.target.value)}
                                placeholder="06..."
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                            {profileForm.errors.telephone && (
                                <p className="mt-1 text-xs text-rose-600">{profileForm.errors.telephone}</p>
                            )}
                        </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                        <button
                            type="submit"
                            disabled={profileForm.processing}
                            style={{ backgroundColor: '#1E293B' }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                            className="px-4 py-2 rounded-xl text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                            Enregistrer les modifications
                        </button>
                    </div>
                </form>

                {/* Sécurité & Mot de passe */}
                <form
                    onSubmit={submitPassword}
                    className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 flex flex-col justify-between"
                >
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                            <KeyRound className="w-4 h-4 text-blue-600" />
                            <h3 className="text-sm font-bold text-slate-900">
                                Sécurité & Mot de passe
                            </h3>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Mot de passe actuel
                            </label>
                            <input
                                type="password"
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                required
                            />
                            {passwordForm.errors.current_password && (
                                <p className="mt-1 text-xs text-rose-600">{passwordForm.errors.current_password}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Nouveau mot de passe
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    placeholder="Minimum 8 caractères"
                                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                    required
                                />
                                {passwordForm.errors.password && (
                                    <p className="mt-1 text-xs text-rose-600">{passwordForm.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Confirmer
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                        <button
                            type="submit"
                            disabled={passwordForm.processing}
                            style={{ backgroundColor: '#1E293B' }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                            className="px-4 py-2 rounded-xl text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                            Mettre à jour le mot de passe
                        </button>
                    </div>
                </form>
            </div>

            {/* Rôle, Permissions & Activité récente */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100">
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Mes permissions ({roleDetails?.permissions?.length || 0})
                        </h3>
                    </div>
                    <p className="text-xs text-slate-500 mb-3">
                        {roleDetails?.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {(roleDetails?.permissions || []).map((perm) => (
                            <span
                                key={perm.code}
                                title={perm.description}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                            >
                                <span className="text-[10px] font-bold text-amber-700">{perm.module}</span>
                                <span>{perm.code}</span>
                            </span>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100">
                        <ScrollText className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Historique récent de mon compte
                        </h3>
                    </div>
                    {recentLogs.length === 0 ? (
                        <p className="text-xs text-slate-500">Aucune action enregistrée récemment.</p>
                    ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto">
                            {recentLogs.map((log) => (
                                <div
                                    key={log.id}
                                    className="flex items-start justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-xs"
                                >
                                    <div>
                                        <span className="font-semibold text-slate-800">{log.action}</span>
                                        {log.details && (
                                            <p className="text-slate-500 text-[11px] mt-0.5">{log.details}</p>
                                        )}
                                    </div>
                                    <span className="text-[11px] text-slate-400 shrink-0">
                                        {log.created_at ? new Date(log.created_at).toLocaleString('fr-FR') : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
