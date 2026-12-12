import React from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Transition } from '@headlessui/react';
import { CheckCircle2 } from 'lucide-react';

export default function UpdateProfileInformationForm({ mustVerifyEmail, status }) {
    const user = usePage().props.auth?.user || {
        name: 'Pr. A. Benmoussa',
        email: 'a.benmoussa@enset-media.ac.ma',
    };

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: user.name || '',
        email: user.email || '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <section>
            <header className="border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-base font-bold text-slate-900">
                    Informations personnelles
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Mettez à jour votre nom complet et votre adresse e-mail institutionnelle.
                </p>
            </header>

            <form onSubmit={submit} className="space-y-5 max-w-xl">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Nom complet
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        autoComplete="name"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
                    />
                    {errors.name && (
                        <p className="mt-1.5 text-xs text-rose-600">{errors.name}</p>
                    )}
                </div>

                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Adresse e-mail
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="username"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
                    />
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>
                    )}
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                        Votre adresse e-mail n'est pas encore vérifiée.{' '}
                        <Link
                            href={route('verification.send')}
                            method="post"
                            as="button"
                            className="font-semibold underline hover:text-amber-900"
                        >
                            Cliquez ici pour renvoyer l'e-mail de vérification.
                        </Link>
                        {status === 'verification-link-sent' && (
                            <p className="mt-1.5 font-medium text-emerald-700">
                                Un nouveau lien de vérification a été envoyé à votre adresse.
                            </p>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium shadow-2xs transition cursor-pointer"
                    >
                        Enregistrer les modifications
                    </button>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out duration-200"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out duration-200"
                        leaveTo="opacity-0"
                    >
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" />
                            Enregistré
                        </span>
                    </Transition>
                </div>
            </form>
        </section>
    );
}