import React from 'react';
import { X } from 'lucide-react';

export default function Modal({
    show = false,
    onClose,
    title,
    children,
    footer,
    maxWidth = 'lg',
}) {
    if (!show) {
        return null;
    }

    let largeur = 'max-w-lg';
    if (maxWidth === 'sm') largeur = 'max-w-sm';
    if (maxWidth === 'md') largeur = 'max-w-md';
    if (maxWidth === 'xl') largeur = 'max-w-2xl';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Fond sombre derrière la fenêtre */}
            <div
                className="fixed inset-0 bg-slate-900/50"
                onClick={onClose}
            />

            {/* Boîte blanche de la modale */}
            <div className={`relative w-full ${largeur} rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden`}>
                {title && (
                    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                            {title}
                        </h3>
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-slate-400 hover:text-slate-600"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                )}

                <div className={title ? 'max-h-[80vh] overflow-y-auto px-5 py-4' : 'max-h-[85vh] overflow-y-auto'}>
                    {children}
                </div>

                {footer && (
                    <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}