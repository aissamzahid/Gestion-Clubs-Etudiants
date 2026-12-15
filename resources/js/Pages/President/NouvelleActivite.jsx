import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Send, ArrowLeft, AlertTriangle } from 'lucide-react';

function Erreur({ message }) {
    return message ? <p className="mt-1 text-xs text-rose-600">{message}</p> : null;
}

export default function NouvelleActivite({ club = null, types = [], salles = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        club_id: club?.id ?? '',
        titre: '',
        type_activite_id: types[0]?.id ?? '',
        date: '',
        heure_debut: '14:00',
        heure_fin: '17:00',
        salle_id: salles[0]?.id ?? '',
        budget: '0',
        participants: '40',
        description: '',
        logistique: '',
    });

    const salleChoisie = salles.find((s) => String(s.id) === String(data.salle_id));
    const capaciteDepassee = salleChoisie && Number(data.participants) > salleChoisie.capacite;

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/president/activites', { preserveScroll: true });
    };

    return (
        <AppLayout
            title="Proposer une activité"
            breadcrumbs={[
                { label: 'Espace Président', href: '/president/dashboard' },
                { label: 'Proposer une activité' },
            ]}
        >
            <Head title="Proposer une activité" />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Proposer une nouvelle activité
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {club
                            ? `${club.nom} — la demande sera transmise en premier lieu à votre ${club.parrain ?? 'Parrain / Marraine'}.`
                            : 'La demande sera transmise en premier lieu au Parrain / à la Marraine du club.'}
                    </p>
                </div>

                <Link
                    href="/president/dashboard"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Retour</span>
                </Link>
            </div>

            {!club && (
                <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        Votre compte n’est rattaché au bureau d’aucun club pour le mandat courant : la demande sera refusée.
                    </span>
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5"
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Titre de l’activité *
                        </label>
                        <input
                            type="text"
                            value={data.titre}
                            onChange={(e) => setData('titre', e.target.value)}
                            placeholder="Ex: Workshop Intelligence Artificielle"
                            required
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                        <Erreur message={errors.titre} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Type d’événement *
                        </label>
                        <select
                            value={data.type_activite_id}
                            onChange={(e) => setData('type_activite_id', e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                        >
                            {types.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.libelle}
                                </option>
                            ))}
                        </select>
                        <Erreur message={errors.type_activite_id} />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Date souhaitée *
                        </label>
                        <input
                            type="date"
                            value={data.date}
                            onChange={(e) => setData('date', e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                        <Erreur message={errors.date} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Heure de début *
                        </label>
                        <input
                            type="time"
                            value={data.heure_debut}
                            onChange={(e) => setData('heure_debut', e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                        <Erreur message={errors.heure_debut} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Heure de fin *
                        </label>
                        <input
                            type="time"
                            value={data.heure_fin}
                            onChange={(e) => setData('heure_fin', e.target.value)}
                            required
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                        <Erreur message={errors.heure_fin} />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Salle / Espace souhaité
                        </label>
                        <select
                            value={data.salle_id}
                            onChange={(e) => setData('salle_id', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                        >
                            <option value="">Aucune salle (activité extérieure)</option>
                            {salles.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.nom} ({s.capacite} places)
                                </option>
                            ))}
                        </select>
                        {capaciteDepassee ? (
                            <p className="mt-1 text-xs text-amber-700">
                                Capacité insuffisante pour {data.participants} participants.
                            </p>
                        ) : (
                            <Erreur message={errors.salle_id} />
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Budget prévisionnel (MAD)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={data.budget}
                            onChange={(e) => setData('budget', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                        <Erreur message={errors.budget} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Nombre de participants estimé
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={data.participants}
                            onChange={(e) => setData('participants', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                        <Erreur message={errors.participants} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Objectifs et programme détaillé *
                    </label>
                    <textarea
                        rows={4}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Décrivez le déroulement, les intervenants et l'intérêt pédagogique..."
                        required
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                    <Erreur message={errors.description} />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Besoins matériels & logistiques (optionnel)
                    </label>
                    <input
                        type="text"
                        value={data.logistique}
                        onChange={(e) => setData('logistique', e.target.value)}
                        placeholder="Ex: 2 microphones sans fil, vidéoprojecteur, multiprises, tables..."
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                    <Erreur message={errors.logistique} />
                </div>

                <div className="pt-3 flex justify-end gap-3">
                    <Link
                        href="/president/dashboard"
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Annuler
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        style={{ backgroundColor: '#E1A624' }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 cursor-pointer disabled:opacity-60"
                    >
                        <Send className="w-4 h-4" />
                        <span>{processing ? 'Envoi...' : 'Soumettre au Parrain'}</span>
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
