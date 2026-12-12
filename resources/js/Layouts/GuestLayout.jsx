import React from 'react';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F8FAFC] selection:bg-[#E1A624] selection:text-[#1E293B]">
            {/* Panneau Gauche : Bleu nuit ENSET #1E293B */}
            <div
                style={{ backgroundColor: '#1E293B' }}
                className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden"
            >
                {/* Cercles décoratifs en bas à droite (adaptés en bleu nuit / doré subtil) */}
                <div
                    style={{ backgroundColor: 'rgba(225, 166, 36, 0.08)' }}
                    className="pointer-events-none absolute -bottom-28 -right-20 w-[26rem] h-[26rem] rounded-full"
                />
                <div
                    style={{ backgroundColor: 'rgba(225, 166, 36, 0.12)' }}
                    className="pointer-events-none absolute -bottom-16 -right-8 w-72 h-72 rounded-full"
                />
                <div
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)' }}
                    className="pointer-events-none absolute -bottom-6 right-4 w-44 h-44 rounded-full"
                />

                {/* Haut : Logo ENSET Mohammedia */}
                <Link href="/" className="relative z-10 inline-flex items-center gap-3.5 w-fit group">
                    <div className="flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.07] px-2.5 py-2 shadow-sm group-hover:border-[#E1A624]/60 transition">
                        <svg
                            viewBox="0 0 64 46"
                            className="h-7 w-auto text-white"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M6 5V16C6 21.5 10 25 15 25C20 25 24 21.5 24 16V5"
                                stroke="currentColor"
                                strokeWidth="3.6"
                                strokeLinecap="square"
                            />
                            <path d="M3 5H9M21 5H27" stroke="currentColor" strokeWidth="2.6" />
                            <path
                                d="M6 25V41M24 25V41M6 33H24"
                                stroke="currentColor"
                                strokeWidth="3.6"
                                strokeLinecap="square"
                            />
                            <path d="M3 41H9M21 41H27" stroke="currentColor" strokeWidth="2.6" />
                            <path
                                d="M32 5V41M38 5V41"
                                stroke="currentColor"
                                strokeWidth="3.4"
                                strokeLinecap="square"
                            />
                            <path
                                d="M44 7H55C58.5 7 60 9.5 60 12C60 14.5 58 16.5 54.5 16.5H47L44 21"
                                stroke="currentColor"
                                strokeWidth="3.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M44 26H55C58.5 26 60 28.5 60 31C60 33.5 58 35.5 54.5 35.5H47L44 40"
                                stroke="currentColor"
                                strokeWidth="3.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                    <span className="text-base font-bold tracking-tight text-white">
                        ENSET Mohammedia
                    </span>
                </Link>

                {/* Centre : Slogan principal */}
                <div className="relative z-10 max-w-md my-auto">
                    <div
                        style={{ backgroundColor: '#E1A624' }}
                        className="w-12 h-1 rounded-full mb-6"
                    />
                    <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight text-white">
                        Vos clubs, vos activités,{' '}
                        <span style={{ color: '#E1A624' }}>une seule plateforme</span>
                    </h1>
                    <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                        Proposez, validez et suivez les activités parauniversitaires.
                    </p>
                </div>

                {/* Bas : Signature */}
                <div className="relative z-10 text-xs font-medium text-slate-400">
                    Vie Estudiantine · ENSET
                </div>
            </div>

            {/* Panneau Droit : Formulaire */}
            <div className="flex flex-col justify-center items-center px-6 py-12 bg-white lg:bg-[#F8FAFC]">
                {/* En-tête mobile uniquement */}
                <div className="lg:hidden mb-8 text-center">
                    <Link href="/" className="inline-flex items-center gap-2.5">
                        <div
                            style={{ backgroundColor: '#1E293B', color: '#E1A624' }}
                            className="w-9 h-9 rounded-xl font-extrabold text-sm flex items-center justify-center"
                        >
                            EN
                        </div>
                        <span className="text-base font-bold text-slate-900">
                            ENSET Mohammedia
                        </span>
                    </Link>
                </div>

                <div className="w-full max-w-md lg:bg-white lg:p-8 lg:rounded-2xl lg:border lg:border-slate-200 lg:shadow-sm">
                    {children}
                </div>
            </div>
        </div>
    );
}