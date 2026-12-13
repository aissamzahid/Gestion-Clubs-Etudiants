import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Lock, Mail, KeyRound, Eye, EyeOff, ArrowRight, Users } from 'lucide-react';

export default function Login({ status, canResetPassword, demoAccounts = [] }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const fillDemoAccount = (email) => {
        setData({
            ...data,
            email,
            password: 'password',
        });
    };

    return (
        <GuestLayout>
            <Head title="Connexion — ENSET Mohammedia" />

            {/* Icône cadenas en haut */}
            <div
                style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#B47B0E' }}
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
            >
                <Lock className="w-5 h-5" />
            </div>

            <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Bon retour</h2>
                <p className="text-xs text-slate-500 mt-1">
                    Connectez-vous à votre espace selon votre profil ENSET.
                </p>
            </div>

            {status && (
                <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                {/* Champ Email */}
                <div>
                    <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoComplete="username"
                            autoFocus
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="Adresse e-mail institutionnelle"
                            className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                            required
                        />
                    </div>
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.email}</p>
                    )}
                </div>

                {/* Champ Mot de passe avec bouton œil */}
                <div>
                    <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Mot de passe"
                            className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.password}</p>
                    )}
                </div>

                {/* Se souvenir de moi + Mot de passe oublié */}
                <div className="flex items-center justify-between text-xs pt-0.5">
                    <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#1E293B] focus:ring-[#E1A624]"
                        />
                        <span>Se souvenir de moi</span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            style={{ color: '#B47B0E' }}
                            className="font-semibold hover:underline"
                        >
                            Mot de passe oublié ?
                        </Link>
                    )}
                </div>

                {/* Bouton Se connecter */}
                <button
                    type="submit"
                    disabled={processing}
                    style={{ backgroundColor: '#1E293B' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white text-xs font-bold transition shadow-sm disabled:opacity-50 cursor-pointer mt-2"
                >
                    <span>{processing ? 'Connexion...' : 'Se connecter'}</span>
                    <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-xs text-slate-500 pt-2">
                    Pas encore de compte ?{' '}
                    <Link
                        href={route('register')}
                        style={{ color: '#B47B0E' }}
                        className="font-semibold hover:underline"
                    >
                        Créer un compte
                    </Link>
                </p>
            </form>

            {/* Comptes de démonstration cliquables (soutenance / développement) */}
            {demoAccounts.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-200">
                    <div className="flex items-center justify-between mb-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                            <Users className="w-3.5 h-3.5 text-[#B47B0E]" />
                            Comptes de démonstration
                        </span>
                        <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            mdp: password
                        </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
                        {demoAccounts.map((acc) => (
                            <button
                                key={acc.email}
                                type="button"
                                onClick={() => fillDemoAccount(acc.email)}
                                className="text-left px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-amber-50 hover:border-[#E1A624]/60 transition cursor-pointer"
                            >
                                <p className="text-[11px] font-bold text-slate-800 truncate">
                                    {acc.role_code}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                    {acc.name} · {acc.email}
                                </p>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </GuestLayout>
    );
}
