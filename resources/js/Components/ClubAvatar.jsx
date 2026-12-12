const COULEURS = {
    bleu: 'bg-blue-100 text-blue-800',
    vert: 'bg-green-100 text-green-800',
    ambre: 'bg-amber-100 text-amber-800',
    rouge: 'bg-red-100 text-red-800',
    violet: 'bg-violet-100 text-violet-800',
    cyan: 'bg-cyan-100 text-cyan-800',
};

const TAILLES = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-14 w-14 text-2xl',
};

export default function ClubAvatar({ nom, couleur = 'bleu', taille = 'md', className = '' }) {
    return (
        <span
            className={`flex shrink-0 items-center justify-center rounded-xl font-semibold ${COULEURS[couleur] ?? COULEURS.bleu} ${TAILLES[taille] ?? TAILLES.md} ${className}`}
        >
            {nom.replace('Club ', '').charAt(0).toUpperCase()}
        </span>
    );
}