import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { UserPlus, User, Mail, Phone, KeyRound, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        prenom: '',
        nom: '',
        telephone: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Créer un compte — ENSET Mohammedia" />

            <div
                style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#B47B0E' }}
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
            >
                <UserPlus className="w-5 h-5" />
            </div>

            <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Créer un compte</h2>
                <p className="text-xs text-slate-500 mt-1">
                    Inscription étudiant au portail parauniversitaire ENSET.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                id="prenom"
                                type="text"
                                name="prenom"
                                value={data.prenom}
                                autoComplete="given-name"
                                autoFocus
                                onChange={(e) => setData('prenom', e.target.value)}
                                placeholder="Prénom"
                                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                                required
                            />
                        </div>
                        {errors.prenom && (
                            <p className="mt-1 text-xs text-rose-600 font-medium">{errors.prenom}</p>
                        )}
                    </div>

                    <div>
                        <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                id="nom"
                                type="text"
                                name="nom"
                                value={data.nom}
                                autoComplete="family-name"
                                onChange={(e) => setData('nom', e.target.value)}
                                placeholder="Nom"
                                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                                required
                            />
                        </div>
                        {errors.nom && (
                            <p className="mt-1 text-xs text-rose-600 font-medium">{errors.nom}</p>
                        )}
                    </div>
                </div>

                <div>
                    <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoComplete="username"
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="Adresse e-mail institutionnelle"
                            className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                            required
                        />
                    </div>
                    {errors.email && (
                        <p className="mt-1 text-xs text-rose-600 font-medium">{errors.email}</p>
                    )}
                </div>

                <div>
                    <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="telephone"
                            type="text"
                            name="telephone"
                            value={data.telephone}
                            autoComplete="tel"
                            onChange={(e) => setData('telephone', e.target.value)}
                            placeholder="Téléphone (optionnel)"
                            className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                        />
                    </div>
                    {errors.telephone && (
                        <p className="mt-1 text-xs text-rose-600 font-medium">{errors.telephone}</p>
                    )}
                </div>

                <div>
                    <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            autoComplete="new-password"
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
                        <p className="mt-1 text-xs text-rose-600 font-medium">{errors.password}</p>
                    )}
                </div>

                <div>
                    <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="password_confirmation"
                            type={showPassword ? 'text' : 'password'}
                            name="password_confirmation"
                            value={data.password_confirmation}
                            autoComplete="new-password"
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Confirmer le mot de passe"
                            className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#E1A624] focus:ring-1 focus:ring-[#E1A624] transition"
                            required
                        />
                    </div>
                    {errors.password_confirmation && (
                        <p className="mt-1 text-xs text-rose-600 font-medium">
                            {errors.password_confirmation}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    style={{ backgroundColor: '#1E293B' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white text-xs font-bold transition shadow-sm disabled:opacity-50 cursor-pointer mt-2"
                >
                    <span>{processing ? 'Création...' : 'Créer mon compte'}</span>
                    <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-xs text-slate-500 pt-2">
                    Déjà inscrit ?{' '}
                    <Link
                        href={route('login')}
                        style={{ color: '#B47B0E' }}
                        className="font-semibold hover:underline"
                    >
                        Se connecter
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
