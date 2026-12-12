import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    PlusCircle,
    Users,
    FileText,
    Calendar,
    Award,
    History,
    User,
    LogOut,
    Search,
    Bell,
    Menu,
    X,
    CheckCircle,
    Building2,
    ShieldCheck,
    ChevronRight
} from 'lucide-react';

export default function AppLayout({ children, title = 'Tableau de bord', breadcrumbs = [] }) {
    const { auth } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Rôle actif stocké en localStorage
    const [activeRole, setActiveRole] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('enset_dev_role') || 'etudiant';
        }
        return 'etudiant';
    });

    const handleRoleChange = (newRole) => {
        setActiveRole(newRole);
        localStorage.setItem('enset_dev_role', newRole);
    };

    const roleLabels = {
        etudiant: 'Étudiant / Membre',
        president: 'Président de Club',
        parrain: 'Parrain / Marraine',
        ade: 'Membre ADE',
        admin: 'Administration',
        vie_estudiantine: 'Responsable Vie Estudiantine',
    };

    // Menus par rôle alignés sur routes/web.php
    const roleMenus = {
        etudiant: [
            { name: 'Mes Clubs', href: '/etudiant/mes-clubs', icon: Award },
        ],
        president: [
            { name: 'Tableau de bord Club', href: '/president/dashboard', icon: LayoutDashboard },
            { name: 'Proposer une activité', href: '/president/nouvelle-activite', icon: PlusCircle },
            { name: 'Membres & Bureau', href: '/president/membres', icon: Users },
            { name: 'Bilan & Documents', href: '/president/bilan', icon: FileText },
        ],
        parrain: [
            { name: 'Mon Club', href: '/parrain/mon-club', icon: Award },
        ],
        ade: [
            { name: 'Coordination & Avis', href: '/ade/coordination', icon: CheckCircle },
            { name: 'Bureau ADE', href: '/ade/bureau', icon: Users },
        ],
        admin: [
            { name: 'Gestion des Salles', href: '/administration/salles', icon: Building2 },
            { name: 'Contrôle & Éditions', href: '/administration/controle', icon: ShieldCheck },
        ],
        vie_estudiantine: [
            { name: 'Validation Finale', href: '/vie-estudiantine/validation', icon: CheckCircle },
            { name: 'Historique & Archives', href: '/vie-estudiantine/historique', icon: History },
        ],
    };

    const commonMenu = [
        { name: 'Calendrier Global', href: '/calendrier', icon: Calendar },
        { name: 'Clubs & Trombinoscopes', href: '/clubs', icon: Users },
        { name: 'Historique', href: '/historique', icon: History },
        { name: 'Mon Profil', href: '/profile', icon: User },
    ];

    const currentUrl = usePage().url;
    const isActive = (href) => currentUrl.startsWith(href);

    const userName = auth?.user?.name || 'Salma BEN LAMGHAR';
    const userInitials = userName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800">
            {/* Fond sombre sur mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR ENSET */}
            <aside
                style={{ backgroundColor: '#1E293B' }}
                className={`fixed inset-y-0 left-0 z-50 w-64 text-slate-300 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Logo */}
                <div className="h-16 px-5 flex items-center justify-between border-b border-slate-700/60">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white font-bold text-sm">
                            UH2
                        </div>
                        <div>
                            <span className="block text-white font-semibold text-sm">
                                ENSET Mohammedia
                            </span>
                            <span className="block text-[11px] text-slate-400">
                                Université Hassan II
                            </span>
                        </div>
                    </Link>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-slate-400 hover:text-white"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Carte utilisateur */}
                <div className="px-4 py-4 border-b border-slate-700/60">
                    <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700/50">
                        <div className="w-9 h-9 rounded-full bg-slate-600 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                            {userInitials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-white truncate">{userName}</p>
                            <p className="text-xs text-slate-400 truncate">
                                {roleLabels[activeRole]}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
                    <div>
                        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Espace {roleLabels[activeRole]}
                        </p>
                        <div className="space-y-1">
                            {(roleMenus[activeRole] || []).map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.href);
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                                            active
                                                ? 'bg-slate-700/80 text-white border border-slate-600/50'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <Icon
                                            className={`w-4 h-4 shrink-0 ${
                                                active ? 'text-amber-400' : 'text-slate-400'
                                            }`}
                                        />
                                        <span className="truncate">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Navigation Générale
                        </p>
                        <div className="space-y-1">
                            {commonMenu.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.href);
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                                            active
                                                ? 'bg-slate-700/80 text-white border border-slate-600/50'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <Icon
                                            className={`w-4 h-4 shrink-0 ${
                                                active ? 'text-amber-400' : 'text-slate-400'
                                            }`}
                                        />
                                        <span className="truncate">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </nav>

                {/* Déconnexion */}
                <div className="p-3 border-t border-slate-700/60">
                    <button
                        onClick={() => router.post('/logout')}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                    >
                        <LogOut className="w-4 h-4 text-slate-400" />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </aside>

            {/* CONTENU PRINCIPAL */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        {/* Fil d'Ariane */}
                        <nav className="hidden sm:flex items-center gap-1.5 text-sm">
                            <Link href="/" className="text-blue-600 hover:underline font-medium">
                                Accueil
                            </Link>
                            {breadcrumbs.length > 0 ? (
                                breadcrumbs.map((crumb, idx) => (
                                    <React.Fragment key={idx}>
                                        <ChevronRight className="w-4 h-4 text-slate-400" />
                                        {crumb.href ? (
                                            <Link
                                                href={crumb.href}
                                                className="text-blue-600 hover:underline font-medium"
                                            >
                                                {crumb.label}
                                            </Link>
                                        ) : (
                                            <span className="text-slate-600 font-medium">
                                                {crumb.label}
                                            </span>
                                        )}
                                    </React.Fragment>
                                ))
                            ) : (
                                <>
                                    <ChevronRight className="w-4 h-4 text-slate-400" />
                                    <span className="text-slate-600 font-medium">{title}</span>
                                </>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Barre de recherche */}
                        <div className="relative hidden md:block w-64">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Rechercher une activité..."
                                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>

                        {/* Sélecteur [DEV] */}
                        <select
                            value={activeRole}
                            onChange={(e) => handleRoleChange(e.target.value)}
                            className="text-xs font-medium bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
                            title="Sélecteur temporaire de développement"
                        >
                            <option value="etudiant">[DEV] Étudiant</option>
                            <option value="president">[DEV] Président</option>
                            <option value="parrain">[DEV] Parrain</option>
                            <option value="ade">[DEV] ADE</option>
                            <option value="admin">[DEV] Administration</option>
                            <option value="vie_estudiantine">[DEV] Vie Estudiantine</option>
                        </select>

                        {/* Notifications */}
                        <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                                2
                            </span>
                        </button>

                        {/* Avatar */}
                        <Link
                            href="/profile"
                            className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center border border-slate-300"
                        >
                            {userInitials}
                        </Link>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}