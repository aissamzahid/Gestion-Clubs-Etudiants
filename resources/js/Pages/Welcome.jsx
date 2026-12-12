import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    Sparkles,
    Compass,
    Handshake,
    Lightbulb,
    ArrowRight,
} from 'lucide-react';

export default function Welcome({ auth }) {
    const piliersVision = [
        {
            titre: 'Une vie associative unifiée',
            description:
                'Rassembler toutes les initiatives étudiantes, culturelles, sportives et techniques de l’ENSET Mohammedia au sein d’un espace commun.',
            icone: Compass,
            accent: 'gold',
        },
        {
            titre: 'Transparence & Fluidité',
            description:
                'Simplifier les échanges entre les porteurs de projets et l’institution pour donner vie plus rapidement aux idées des étudiants.',
            icone: Lightbulb,
            accent: 'blue',
        },
        {
            titre: 'Synergie sur le campus',
            description:
                'Favoriser la collaboration entre les différents clubs et renforcer le lien avec les enseignants encadrants et la vie estudiantine.',
            icone: Handshake,
            accent: 'emerald',
        },
        {
            titre: 'Valorisation de l’engagement',
            description:
                'Mettre en lumière le dynamisme des étudiants ingénieurs et conserver la mémoire vivante des événements marquants de l’école.',
            icone: Sparkles,
            accent: 'gold',
        },
    ];

    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;
        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % piliersVision.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [isPaused, piliersVision.length]);

    // Calcule la position relative de chaque carte dans la boucle (-1 = en haut, 0 = centre actif, 1 = en bas, 2 = en attente dessous)
    const getRelativePosition = (index) => {
        const total = piliersVision.length;
        const diff = (index - activeIndex + total) % total;
        if (diff === total - 1) return -1; // Remonte au-dessus et s'estompe
        return diff; // 0 = carte principale, 1 = carte juste en dessous, 2 = cachée plus bas
    };

    return (
        <>
            <Head title="Portail Parauniversitaire — ENSET Mohammedia" />

            <style>{`
                @keyframes fadeUp {
                    0% {
                        opacity: 0;
                        transform: translateY(18px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes pulseGlow {
                    0%, 100% {
                        opacity: 0.16;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 0.28;
                        transform: scale(1.06);
                    }
                }
                .animate-fade-up {
                    animation: fadeUp 0.7s ease-out forwards;
                }
                .animate-fade-up-delay-1 {
                    opacity: 0;
                    animation: fadeUp 0.7s ease-out 0.12s forwards;
                }
                .animate-fade-up-delay-2 {
                    opacity: 0;
                    animation: fadeUp 0.7s ease-out 0.24s forwards;
                }
                .animate-fade-up-delay-3 {
                    opacity: 0;
                    animation: fadeUp 0.7s ease-out 0.36s forwards;
                }
                .animate-glow {
                    animation: pulseGlow 7s ease-in-out infinite;
                }
            `}</style>

            <div
                style={{ backgroundColor: '#1E293B' }}
                className="relative min-h-screen text-white flex flex-col justify-between overflow-hidden selection:bg-[#E1A624] selection:text-[#1E293B]"
            >
                {/* Halos lumineux animés en arrière-plan */}
                <div
                    style={{ backgroundColor: '#E1A624' }}
                    className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full blur-3xl animate-glow"
                />
                <div className="pointer-events-none absolute -bottom-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-500/20 blur-3xl animate-glow" />

                {/* Grille subtile en fond */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage:
                            'radial-gradient(#ffffff 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                    }}
                />

                {/* Barre de navigation */}
                <header className="relative z-10 border-b border-white/10 bg-[#1E293B]/80 backdrop-blur-md">
                    <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                        {/* Logo UH2C / ENSET blanc fidèle à l'image */}
                        <div className="flex items-center gap-3.5">
                            <div className="flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-2 shadow-sm">
                                <svg
                                    viewBox="0 0 64 46"
                                    className="h-8 w-auto text-white"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    {/* Lettre U */}
                                    <path
                                        d="M6 5V16C6 21.5 10 25 15 25C20 25 24 21.5 24 16V5"
                                        stroke="currentColor"
                                        strokeWidth="3.6"
                                        strokeLinecap="square"
                                    />
                                    <path d="M3 5H9M21 5H27" stroke="currentColor" strokeWidth="2.6" />
                                    {/* Lettre H */}
                                    <path
                                        d="M6 25V41M24 25V41M6 33H24"
                                        stroke="currentColor"
                                        strokeWidth="3.6"
                                        strokeLinecap="square"
                                    />
                                    <path d="M3 41H9M21 41H27" stroke="currentColor" strokeWidth="2.6" />
                                    {/* Deux barres verticales centrales */}
                                    <path
                                        d="M32 5V41M38 5V41"
                                        stroke="currentColor"
                                        strokeWidth="3.4"
                                        strokeLinecap="square"
                                    />
                                    {/* Motif calligraphique droit */}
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
                            <div>
                                <span className="text-white font-bold text-base tracking-tight block leading-none">
                                    ENSET Mohammedia
                                </span>
                                <span className="text-xs text-slate-300 mt-1 block">
                                    Activités Parauniversitaires
                                </span>
                            </div>
                        </div>

                        <nav className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href="/calendrier"
                                    style={{ backgroundColor: '#E1A624', color: '#1E293B' }}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold hover:brightness-110 transition-all duration-200 shadow-md"
                                >
                                    <span>Accéder à mon espace</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition"
                                    >
                                        Se connecter
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        style={{ backgroundColor: '#E1A624', color: '#1E293B' }}
                                        className="px-4 py-2 rounded-xl text-xs font-bold hover:brightness-110 transition-all duration-200 shadow-md"
                                    >
                                        Créer un compte
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Section Hero */}
                <main className="relative z-10 max-w-7xl mx-auto px-6 py-12 flex-1 flex flex-col justify-center">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Colonne Gauche (6 cols) */}
                        <div className="lg:col-span-6">
                            <div
                                style={{
                                    backgroundColor: 'rgba(225, 166, 36, 0.16)',
                                    borderColor: 'rgba(225, 166, 36, 0.35)',
                                    color: '#E1A624',
                                }}
                                className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold mb-5"
                            >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Portail Officiel Vie Estudiantine & Clubs</span>
                            </div>

                            <h1 className="animate-fade-up-delay-1 text-3xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight">
                                Dynamisez la vie associative de l’
                                <span style={{ color: '#E1A624' }}>ENSET Mohammedia</span>
                            </h1>

                            <p className="animate-fade-up-delay-2 text-sm sm:text-base text-slate-300 mt-5 leading-relaxed max-w-xl">
                                Née de la volonté de moderniser et de fédérer l’engagement étudiant, cette plateforme digitale accompagne la créativité des clubs et facilite la coordination de chaque initiative au sein de l’école.
                            </p>

                            <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href={auth?.user ? '/calendrier' : route('login')}
                                    style={{ backgroundColor: '#E1A624', color: '#1E293B' }}
                                    className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold hover:brightness-110 transition-all duration-200 shadow-lg"
                                >
                                    <span>
                                        {auth?.user
                                            ? 'Ouvrir le calendrier global'
                                            : 'Se connecter au portail'}
                                    </span>
                                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                                </Link>

                                <Link
                                    href={auth?.user ? '/clubs' : route('login')}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold backdrop-blur-sm transition-all duration-200"
                                >
                                    <span>Découvrir les clubs</span>
                                </Link>
                            </div>
                        </div>

                        {/* Colonne Droite (6 cols) : Défilement vertical automatique continu (auto-scroll en boucle) */}
                        <div
                            className="lg:col-span-6 flex items-center gap-4"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                            {/* Fenêtre de défilement vertical */}
                            <div className="relative flex-1 h-[310px] overflow-hidden">
                                {piliersVision.map((pilier, index) => {
                                    const Icone = pilier.icone;
                                    const pos = getRelativePosition(index);

                                    // Positionnement vertical fluide selon le cycle
                                    let translateY = 260;
                                    let opacity = 0;
                                    let scale = 0.96;
                                    let zIndex = 1;

                                    if (pos === -1) {
                                        // Remonte au-dessus et disparaît doucement
                                        translateY = -125;
                                        opacity = 0;
                                        scale = 0.96;
                                        zIndex = 1;
                                    } else if (pos === 0) {
                                        // Carte principale en haut (mise en avant)
                                        translateY = 12;
                                        opacity = 1;
                                        scale = 1;
                                        zIndex = 10;
                                    } else if (pos === 1) {
                                        // Carte suivante juste au-dessous
                                        translateY = 152;
                                        opacity = 0.72;
                                        scale = 0.98;
                                        zIndex = 5;
                                    } else {
                                        // Carte en attente sous la fenêtre (invisible lors du retour en bas)
                                        translateY = 290;
                                        opacity = 0;
                                        scale = 0.95;
                                        zIndex = 0;
                                    }

                                    return (
                                        <div
                                            key={index}
                                            onClick={() => setActiveIndex(index)}
                                            style={{
                                                transform: `translateY(${translateY}px) scale(${scale})`,
                                                opacity,
                                                zIndex,
                                                transition:
                                                    pos === 2
                                                        ? 'none'
                                                        : 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s ease',
                                            }}
                                            className={`absolute inset-x-0 cursor-pointer flex items-start gap-4 rounded-2xl border p-5 backdrop-blur-md shadow-xl ${
                                                pos === 0
                                                    ? 'border-[#E1A624]/60 bg-white/[0.11]'
                                                    : 'border-white/10 bg-white/[0.05]'
                                            }`}
                                        >
                                            <div
                                                style={
                                                    pilier.accent === 'gold'
                                                        ? {
                                                              backgroundColor: 'rgba(225, 166, 36, 0.2)',
                                                              color: '#E1A624',
                                                          }
                                                        : undefined
                                                }
                                                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                                                    pilier.accent === 'blue'
                                                        ? 'bg-blue-400/15 text-blue-300'
                                                        : pilier.accent === 'emerald'
                                                        ? 'bg-emerald-400/15 text-emerald-300'
                                                        : ''
                                                }`}
                                            >
                                                <Icone className="w-5 h-5" />
                                            </div>

                                            <div>
                                                <h3
                                                    className={`text-sm font-bold transition-colors ${
                                                        pos === 0 ? 'text-[#E1A624]' : 'text-white'
                                                    }`}
                                                >
                                                    {pilier.titre}
                                                </h3>
                                                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                                                    {pilier.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Indicateurs de progression verticaux */}
                            <div className="hidden sm:flex flex-col gap-2">
                                {piliersVision.map((_, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setActiveIndex(idx)}
                                        aria-label={`Afficher le pilier ${idx + 1}`}
                                        style={
                                            activeIndex === idx
                                                ? { backgroundColor: '#E1A624' }
                                                : undefined
                                        }
                                        className={`w-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                            activeIndex === idx
                                                ? 'h-7'
                                                : 'h-2 bg-white/25 hover:bg-white/50'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </main>

                {/* Pied de page */}
                <footer className="relative z-10 border-t border-white/10 bg-[#1E293B]/90 py-4 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} ENSET Mohammedia — Université Hassan II de Casablanca. Plateforme des Activités Parauniversitaires.
                </footer>
            </div>
        </>
    );
}