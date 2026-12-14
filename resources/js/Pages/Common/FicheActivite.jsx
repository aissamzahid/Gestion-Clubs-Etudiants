import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Check, Clock, MapPin, Tag, Users, Wallet, XCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import BadgeStatut from '@/Components/BadgeStatut';
import { formatDate, formatHeure } from '@/utils';

const ETAPES = [
    { cle: 'brouillon', label: 'Brouillon' },
    { cle: 'attente_parrain', label: 'Parrain' },
    { cle: 'attente_ade', label: 'ADE' },
    { cle: 'attente_vie', label: 'Vie est.' },
    { cle: 'attente_logistique', label: 'Salle' },
    { cle: 'approuvee', label: 'Approuvée' },
];

const ECHECS = ['rejetee', 'annulee'];

const POINTS = {
    ok: 'bg-green-500',
    ko: 'bg-red-500',
    info: 'bg-slate-400',
};

function etatEtape(statut, index) {
    if (ECHECS.includes(statut)) return 'a_venir';
    const courant = ETAPES.findIndex((e) => e.cle === statut);
    if (courant === -1 || statut === 'approuvee') return 'faite';
    if (index < courant) return 'faite';
    if (index === courant) return 'en_cours';
    return 'a_venir';
}

function Etape({ label, etat }) {
    const styles = {
        faite: 'bg-green-600 text-white',
        en_cours: 'bg-amber-500 text-white',
        a_venir: 'bg-slate-200 text-slate-400',
    };

    return (
        <div className="text-center">
            <div className={`mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-full ${styles[etat]}`}>
                {etat === 'faite' && <Check className="h-4 w-4" />}
                {etat === 'en_cours' && <Clock className="h-4 w-4" />}
            </div>
            <p className={`text-xs ${etat === 'en_cours' ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                {label}
            </p>
        </div>
    );
}

function Info({ icone: Icone, label, children }) {
    return (
        <div className="flex items-start gap-3 border-b border-slate-100 py-2.5 text-sm last:border-0">
            <Icone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <span className="w-20 shrink-0 text-slate-500">{label}</span>
            <span className="text-slate-900">{children}</span>
        </div>
    );
}

function retour() {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        router.visit('/calendrier');
    }
}

function annuler(activite) {
    const motif = window.prompt(`Motif de l'annulation de « ${activite.titre} » :`);
    if (motif && motif.trim()) {
        router.post(`/activites/${activite.id}/annuler`, { motif }, { preserveScroll: true });
    }
}

export default function FicheActivite({ activite = null }) {

    if (!activite) {
        return (
            <AppLayout title="Activité introuvable">
                <Head title="Activité introuvable" />
                <p className="text-slate-500">Cette activité n'existe pas.</p>
                <Link href="/calendrier" className="mt-3 inline-block text-sm font-medium text-enset-700">
                    ← Retour au calendrier
                </Link>
            </AppLayout>
        );
    }

    const echec = ECHECS.includes(activite.statut);
    const memeJour = activite.debut.slice(0, 10) === activite.fin.slice(0, 10);

    return (
        <AppLayout title="Détail de l'activité">
            <Head title={activite.titre} />

            <button
                type="button"
                onClick={retour}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-enset-700 cursor-pointer"
            >
                <ArrowLeft className="h-4 w-4" />
                Retour
            </button>

            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <Link href={`/clubs/${activite.clubId}`} className="text-sm text-slate-500 hover:text-enset-700">
                        {activite.club}
                    </Link>
                    <h2 className="text-2xl font-semibold text-slate-900">{activite.titre}</h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                        {activite.code} • {activite.statutLibelle}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <BadgeStatut status={activite.badge} />
                    {activite.peutAnnuler && (
                        <button
                            type="button"
                            onClick={() => annuler(activite)}
                            className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                            Annuler l’activité
                        </button>
                    )}
                </div>
            </div>

            {echec && (
                <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                    <XCircle className="h-5 w-5" />
                    {activite.statut === 'rejetee'
                        ? 'Cette demande a été rejetée.'
                        : 'Cette activité a été annulée.'}
                </div>
            )}

            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {ETAPES.map((etape, i) => (
                        <Etape key={etape.cle} label={etape.label} etat={etatEtape(activite.statut, i)} />
                    ))}
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-2 text-sm font-semibold text-slate-900">Informations</h3>
                    <Info icone={Calendar} label="Date">
                        {formatDate(activite.debut)}, {formatHeure(activite.debut)} à{' '}
                        {memeJour
                            ? formatHeure(activite.fin)
                            : `${formatDate(activite.fin)}, ${formatHeure(activite.fin)}`}
                    </Info>
                    <Info icone={MapPin} label="Salle">
                        {activite.salle}
                    </Info>
                    <Info icone={Tag} label="Type">
                        {activite.type}
                    </Info>
                    <Info icone={Wallet} label="Budget">
                        {activite.budget.toLocaleString('fr-FR')} DH
                    </Info>
                    <Info icone={Users} label="Public">
                        {activite.participants} participants
                    </Info>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{activite.description}</p>
                    {activite.objectif && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            <strong>Objectif :</strong> {activite.objectif}
                        </p>
                    )}
                    {activite.bilan && (
                        <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-900">
                            <strong>Bilan :</strong> {activite.bilan}
                        </p>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold text-slate-900">Historique</h3>
                    <div className="space-y-4">
                        {activite.historique.map((ev, i) => (
                            <div key={i} className="flex gap-3">
                                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${POINTS[ev.type] ?? POINTS.info}`} />
                                <div className="leading-snug">
                                    <p className="text-sm text-slate-900">{ev.label}</p>
                                    <p className="text-xs text-slate-500">
                                        {ev.auteur} · {formatDate(ev.date)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}