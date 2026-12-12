import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Lock, Mail, KeyRound, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login({ status, canResetPassword }) {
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
                    Connectez-vous à votre espace.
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
        </GuestLayout>
    );
}