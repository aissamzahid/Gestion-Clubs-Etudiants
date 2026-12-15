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
    ChevronRight,
    KeyRound,
    ScrollText,
    CheckCheck,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';

export default function AppLayout({ children, title = 'Tableau de bord', breadcrumbs = [] }) {
    const { auth, bureauClubs, notifications, flash } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    const roleCode = auth?.user?.role?.code || 'ETUDIANT';
    const roleLibelle = auth?.user?.role?.libelle || 'Étudiant / Adhérent';
    const userPermissions = auth?.user?.permissions || [];

    const hasPermission = (perm) => roleCode === 'ADMIN' || userPermissions.includes(perm);

    const roleMenus = {
        ADMIN: [
            { name: 'Comptes Utilisateurs', href: '/admin/utilisateurs', icon: Users, perm: 'users.manage' },
            { name: 'Rôles & Permissions', href: '/admin/roles-permissions', icon: KeyRound, perm: 'roles.manage' },
            { name: 'Journal d\'Audit', href: '/admin/journal-audit', icon: ScrollText, perm: 'audit.view' },
            { name: 'Gestion des Salles', href: '/administration/salles', icon: Building2 },
            { name: 'Contrôle & Éditions', href: '/administration/controle', icon: ShieldCheck },
            { name: 'Suivi des dossiers', href: '/vie-estudiantine/validation', icon: CheckCircle },
        ],
        ETUDIANT: [
            { name: 'Mes Clubs', href: '/etudiant/mes-clubs', icon: Award },
        ],
        BUREAU_CLUB: [
            { name: 'Tableau de bord Club', href: '/president/dashboard', icon: LayoutDashboard },
            { name: 'Proposer une activité', href: '/president/nouvelle-activite', icon: PlusCircle, perm: 'activites.propose' },
            { name: 'Membres & Bureau', href: '/president/membres', icon: Users, perm: 'membres.manage' },
            { name: 'Bilan & Documents', href: '/president/bilan', icon: FileText },
            { name: 'Mes Clubs', href: '/etudiant/mes-clubs', icon: Award },
        ],
        MARRAINE_PARRAIN: [
            { name: 'Mon Club', href: '/parrain/mon-club', icon: Award, perm: 'activites.valider_1' },
        ],
        MEMBRE_ADE: [
            { name: 'Coordination & Avis', href: '/ade/coordination', icon: CheckCircle, perm: 'activites.aviser_2' },
            { name: 'Bureau ADE', href: '/ade/bureau', icon: Users },
            { name: 'Mes Clubs', href: '/etudiant/mes-clubs', icon: Award },
        ],
        RESPONSABLE_VIE_ESTUDIANTINE: [
            { name: 'Dépôt des dossiers', href: '/vie-estudiantine/validation', icon: CheckCircle },
            { name: 'Gestion des Salles', href: '/administration/salles', icon: Building2, perm: 'salles.reserver' },
            { name: 'Contrôle & Éditions', href: '/administration/controle', icon: ShieldCheck },
            { name: 'Historique & Archives', href: '/vie-estudiantine/historique', icon: History },
        ],
        VICE_DIRECTEUR: [
            { name: 'Réservations de salles', href: '/administration/salles', icon: Building2, perm: 'salles.reserver' },
            { name: 'Visa du Vice-Directeur', href: '/vie-estudiantine/validation', icon: CheckCircle },
            { name: 'Contrôle & Éditions', href: '/administration/controle', icon: ShieldCheck },
            { name: 'Historique & Archives', href: '/vie-estudiantine/historique', icon: History },
        ],
        SECRETAIRE_GENERALE: [
            { name: 'Visa de la Secrétaire Générale', href: '/vie-estudiantine/validation', icon: CheckCircle },
            { name: 'Contrôle & Éditions', href: '/administration/controle', icon: ShieldCheck },
            { name: 'Historique & Archives', href: '/vie-estudiantine/historique', icon: History },
        ],
    };

    const visibleRoleMenu = (roleMenus[roleCode] || []).filter(
        (item) => !item.perm || hasPermission(item.perm)
    );

    const commonMenu = [
        { name: 'Calendrier Global', href: '/calendrier', icon: Calendar },
        { name: 'Clubs & Trombinoscopes', href: '/clubs', icon: Users },
        { name: 'Historique', href: '/historique', icon: History },
        { name: 'Mon Profil', href: '/profile', icon: User },
    ];

    const currentUrl = usePage().url;
    const isActive = (href) => currentUrl.startsWith(href);

    const userName = auth?.user?.name || 'Utilisateur ENSET';
    const userInitials = userName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    const unreadCount = notifications?.unread_count ?? 0;
    const notifItems = notifications?.items ?? [];

    const markAllRead = () => {
        router.post('/notifications/read-all', {}, { preserveScroll: true });
    };

    const markOneRead = (id) => {
        router.post(`/notifications/${id}/read`, {}, { preserveScroll: true });
    };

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
                        <div className="w-9 h-9 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center text-xs font-semibold shrink-0">
                            {userInitials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-white truncate">{userName}</p>
                            <p className="text-[11px] text-amber-300/90 truncate font-medium">
                                {roleLibelle}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
                    <div>
                        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Espace {roleCode === 'ADMIN' ? 'Administration' : roleLibelle}
                        </p>
                        <div className="space-y-1">
                            {visibleRoleMenu.map((item) => {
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
                        type="button"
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
                            <Link href="/dashboard" className="text-blue-600 hover:underline font-medium">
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
                        {bureauClubs?.clubs?.length > 1 && (
                            <select
                                aria-label="Club du bureau actif"
                                value={bureauClubs.actif}
                                onChange={(e) => router.post('/president/club-actif', { club_id: e.target.value }, { preserveScroll: true, preserveState: false })}
                                className="max-w-36 rounded-lg border-slate-200 bg-white py-1.5 pl-2 text-xs font-medium text-slate-700"
                            >
                                {bureauClubs.clubs.map((club) => <option key={club.id} value={club.id}>{club.sigle} · {club.poste}</option>)}
                            </select>
                        )}
                        {/* Barre de recherche */}
                        <div className="relative hidden md:block w-64">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Rechercher une activité..."
                                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                            />
                        </div>

                        {/* Badge rôle actif */}
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                            {roleCode}
                        </span>

                        {/* Notifications */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setNotifOpen(!notifOpen)}
                                className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                            >
                                <Bell className="w-5 h-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {notifOpen && (
                                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg z-50 overflow-hidden">
                                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-800">
                                            Notifications ({unreadCount})
                                        </span>
                                        {unreadCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={markAllRead}
                                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                                            >
                                                <CheckCheck className="w-3.5 h-3.5" />
                                                Tout lire
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                                        {notifItems.length === 0 ? (
                                            <p className="p-4 text-xs text-slate-500 text-center">
                                                Aucune notification pour le moment.
                                            </p>
                                        ) : (
                                            notifItems.map((n) => (
                                                <div
                                                    key={n.id}
                                                    onClick={() => !n.est_lu && markOneRead(n.id)}
                                                    className={`px-4 py-3 text-xs cursor-pointer transition ${
                                                        n.est_lu ? 'bg-white text-slate-500' : 'bg-blue-50/50 text-slate-800 hover:bg-blue-50'
                                                    }`}
                                                >
                                                    <p className="font-semibold">{n.titre}</p>
                                                    <p className="mt-0.5 text-[11px] leading-relaxed">{n.message}</p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Avatar */}
                        <Link
                            href="/profile"
                            className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center border border-slate-300"
                            title={userName}
                        >
                            {userInitials}
                        </Link>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
                    {flash?.success && (
                        <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mb-5 flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{flash.error}</span>
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
