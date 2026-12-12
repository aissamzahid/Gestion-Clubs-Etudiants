import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { KeyRound, Mail, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Mot de passe oublié — ENSET Mohammedia" />

            <div
                style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#B47B0E' }}
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
            >
                <KeyRound className="w-5 h-5" />
            </div>

            <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Mot de passe oublié</h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Entrez votre adresse e-mail institutionnelle pour recevoir un lien de réinitialisation.
                </p>
            </div>

            {status && (
                <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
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

                <button
                    type="submit"
                    disabled={processing}
                    style={{ backgroundColor: '#1E293B' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white text-xs font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                    <span>
                        {processing ? 'Envoi en cours...' : 'Envoyer le lien'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center pt-2">
                    <Link
                        href={route('login')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Retour à la connexion</span>
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}