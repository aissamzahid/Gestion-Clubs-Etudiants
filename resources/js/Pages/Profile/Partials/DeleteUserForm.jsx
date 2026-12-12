import React, { useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import { AlertTriangle } from 'lucide-react';

export default function DeleteUserForm() {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
        clearErrors();
        reset();
    };

    return (
        <section>
            <header className="border-b border-rose-100 pb-4 mb-5">
                <h2 className="text-base font-bold text-rose-700">
                    Supprimer le compte
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Une fois votre compte supprimé, toutes vos données et historiques associés seront définitivement effacés.
                </p>
            </header>

            <button
                type="button"
                onClick={confirmUserDeletion}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium shadow-2xs transition cursor-pointer"
            >
                Supprimer mon compte
            </button>

            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteUser} className="p-6">
                    <div className="flex items-start gap-3.5 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Confirmer la suppression du compte
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Cette action est irréversible. Veuillez saisir votre mot de passe pour confirmer la suppression définitive.
                            </p>
                        </div>
                    </div>

                    <div className="mt-4">
                        <label htmlFor="delete_password" className="sr-only">
                            Mot de passe
                        </label>
                        <input
                            id="delete_password"
                            type="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Votre mot de passe"
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15"
                        />
                        {errors.password && (
                            <p className="mt-1.5 text-xs text-rose-600">{errors.password}</p>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition cursor-pointer"
                        >
                            Annuler
                        </button>

                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-medium transition cursor-pointer"
                        >
                            Confirmer la suppression
                        </button>
                    </div>
                </form>
            </Modal>
        </section>
    );
}