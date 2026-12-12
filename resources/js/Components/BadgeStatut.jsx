import React from 'react';

const STATUS_STYLES = {
    brouillon: { label: 'Brouillon', classes: 'bg-slate-100 text-slate-700 border-slate-200' },
    en_attente_parrain: { label: 'En attente d’avis parrain', classes: 'bg-amber-50 text-amber-800 border-amber-200/80' },
    en_attente_ade: { label: 'En attente d’avis ADE', classes: 'bg-amber-50 text-amber-800 border-amber-200/80' },
    en_attente_salle: { label: 'En attente de salle', classes: 'bg-amber-50 text-amber-800 border-amber-200/80' },
    en_attente_vie_est: { label: 'Validation Vie Estudiantine', classes: 'bg-blue-50 text-blue-700 border-blue-200/80' },
    a_modifier: { label: 'À modifier', classes: 'bg-orange-50 text-orange-800 border-orange-200/80' },
    valide: { label: 'Validée', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' },
    refuse: { label: 'Refusée', classes: 'bg-rose-50 text-rose-700 border-rose-200/80' },
    cloture: { label: 'Clôturée', classes: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export default function BadgeStatut({ status }) {
    const config = STATUS_STYLES[status] || {
        label: status || 'Inconnu',
        classes: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border leading-tight ${config.classes}`}>
            {config.label}
        </span>
    );
}