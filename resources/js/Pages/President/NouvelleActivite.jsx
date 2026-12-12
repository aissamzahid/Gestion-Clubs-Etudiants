import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Send, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function NouvelleActivite() {
    const [titre, setTitre] = useState('');
    const [categorie, setCategorie] = useState('Formation / Atelier');
    const [date, setDate] = useState('');
    const [heureDebut, setHeureDebut] = useState('14:00');
    const [heureFin, setHeureFin] = useState('17:00');
    const [salle, setSalle] = useState('Amphithéâtre A');
    const [budget, setBudget] = useState('0');
    const [participants, setParticipants] = useState('40');
    const [description, setDescription] = useState('');
    const [logistique, setLogistique] = useState('');
    const [envoye, setEnvoye] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setEnvoye(true);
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
                        La demande sera transmise en premier lieu à votre Parrain (Pr. A. Benmoussa).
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

            {envoye ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Demande soumise avec succès !
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                        Votre dossier « {titre} » a été envoyé au Parrain du club pour avis pédagogique.
                    </p>
                    <div className="mt-6 flex justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setEnvoye(false);
                                setTitre('');
                                setDescription('');
                            }}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Nouvelle demande
                        </button>
                        <Link
                            href="/president/dashboard"
                            style={{ backgroundColor: '#E1A624' }}
                            className="px-5 py-2 rounded-xl text-white text-sm font-semibold"
                        >
                            Suivre mes demandes
                        </Link>
                    </div>
                </div>
            ) : (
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
                                value={titre}
                                onChange={(e) => setTitre(e.target.value)}
                                placeholder="Ex: Workshop Intelligence Artificielle"
                                required
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Type d’événement *
                            </label>
                            <select
                                value={categorie}
                                onChange={(e) => setCategorie(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                            >
                                <option>Formation / Atelier</option>
                                <option>Conférence / Table ronde</option>
                                <option>Compétition / Hackathon</option>
                                <option>Événement Culturel / Sportif</option>
                                <option>Sortie / Visite technique</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Date souhaitée *
                            </label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Heure de début *
                            </label>
                            <input
                                type="time"
                                value={heureDebut}
                                onChange={(e) => setHeureDebut(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Heure de fin *
                            </label>
                            <input
                                type="time"
                                value={heureFin}
                                onChange={(e) => setHeureFin(e.target.value)}
                                required
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Salle / Espace souhaité *
                            </label>
                            <select
                                value={salle}
                                onChange={(e) => setSalle(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                            >
                                <option>Amphithéâtre A</option>
                                <option>Amphithéâtre B</option>
                                <option>Salle de Conférences</option>
                                <option>Salle TP B2</option>
                                <option>Hall Principal</option>
                                <option>Terrain de Sport</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Budget prévisionnel (MAD)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Nombre de participants estimé
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={participants}
                                onChange={(e) => setParticipants(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Objectifs et programme détaillé *
                        </label>
                        <textarea
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Décrivez le déroulement, les intervenants et l'intérêt pédagogique..."
                            required
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Besoins matériels & logistiques (optionnel)
                        </label>
                        <input
                            type="text"
                            value={logistique}
                            onChange={(e) => setLogistique(e.target.value)}
                            placeholder="Ex: 2 microphones sans fil, vidéoprojecteur, multiprises, tables..."
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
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
                            style={{ backgroundColor: '#E1A624' }}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 cursor-pointer"
                        >
                            <Send className="w-4 h-4" />
                            <span>Soumettre au Parrain</span>
                        </button>
                    </div>
                </form>
            )}
        </AppLayout>
    );
}