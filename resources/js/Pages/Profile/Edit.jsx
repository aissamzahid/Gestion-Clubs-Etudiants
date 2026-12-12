import React, { useState, useEffect } from 'react';
import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { User, Mail, ShieldCheck, KeyRound, Check, Camera } from 'lucide-react';

export default function Edit() {
    const { auth } = usePage().props;

    // Récupère le rôle simulé (même logique que le sélecteur DEV) ou celui de Laravel
    const [roleActuel, setRoleActuel] = useState('etudiant');

    useEffect(() => {
        const savedRole = localStorage.getItem('enset_dev_role') || auth?.user?.role || 'etudiant';
        setRoleActuel(savedRole);
    }, [auth]);

    // Rôles ayant un profil étudiant (table `etudiants`)
    const estProfilEtudiant = ['etudiant', 'president', 'ade'].includes(roleActuel);

    const LIBELLES_ROLES = {
        etudiant: 'Étudiant ENSET',
        president: 'Président de Club',
        ade: 'Membre Bureau ADE',
        parrain: 'Enseignant Parrain',
        administration: 'Personnel Administration',
        vie_estudiantine: 'Responsable Vie Estudiantine',
    };

    // Champs communs (table `users`)
    const [nom, setNom] = useState(auth?.user?.name || 'Salma BEN LAMGHAR');
    const [email, setEmail] = useState(auth?.user?.email || 'salma.benlamghar@enset-media.ac.ma');
    const [telephone, setTelephone] = useState('06 12 34 56 78');
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoFichier, setPhotoFichier] = useState(null);

    // Champs spécifiques si profil étudiant (table `etudiants`)
    const [codeApogee, setCodeApogee] = useState('21004589');
    const [filiere, setFiliere] = useState('GLSID');
    const [niveau, setNiveau] = useState('2ème année Cycle Ingénieur');

    const [ancienMdp, setAncienMdp] = useState('');
    const [nouveauMdp, setNouveauMdp] = useState('');
    const [messageSucces, setMessageSucces] = useState('');

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setPhotoFichier(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const sauvegarderProfil = (e) => {
        e.preventDefault();
        setMessageSucces('Vos informations de profil ont été mises à jour.');
        setTimeout(() => setMessageSucces(''), 3000);
    };

    const changerMotDePasse = (e) => {
        e.preventDefault();
        if (!ancienMdp || !nouveauMdp) return;
        setAncienMdp('');
        setNouveauMdp('');
        setMessageSucces('Votre mot de passe a été modifié avec succès.');
        setTimeout(() => setMessageSucces(''), 3000);
    };

    const initiales = nom
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    return (
        <AppLayout
            title="Mon Profil"
            breadcrumbs={[
                { label: 'Navigation Générale' },
                { label: 'Mon Profil' },
            ]}
        >
            <Head title="Mon Profil — ENSET" />

            {/* En-tête */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Mon Profil Utilisateur
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Consultez et mettez à jour vos informations personnelles et vos paramètres de sécurité.
                </p>
            </div>

            {messageSucces && (
                <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{messageSucces}</span>
                </div>
            )}

            {/* Carte d'identité ENSET */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 flex flex-col sm:flex-row items-center gap-4">
                {photoPreview ? (
                    <img
                        src={photoPreview}
                        alt={nom}
                        className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 shrink-0"
                    />
                ) : (
                    <div
                        style={{ backgroundColor: '#1E293B' }}
                        className="w-16 h-16 rounded-full text-white font-bold text-lg flex items-center justify-center shrink-0"
                    >
                        {initiales}
                    </div>
                )}

                <div className="text-center sm:text-left">
                    <h2 className="text-lg font-bold text-slate-900">{nom}</h2>
                    <p className="text-xs text-slate-500 flex items-center justify-center sm:justify-start gap-1.5 mt-0.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{email}</span>
                    </p>
                    <span
                        style={{ backgroundColor: 'rgba(225, 166, 36, 0.15)', color: '#E1A624' }}
                        className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{LIBELLES_ROLES[roleActuel] || 'Compte ENSET vérifié'}</span>
                    </span>
                </div>
            </div>

            {/* Grille 2 colonnes : Informations personnelles & Sécurité */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Formulaire Informations personnelles */}
                <form
                    onSubmit={sauvegarderProfil}
                    className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
                >
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <User className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                            Informations du compte
                        </h3>
                    </div>

                    {/* Champ Photo de profil (pour le trombinoscope & profil) */}
                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Photo de profil (JPG, PNG)
                        </label>
                        <label className="flex items-center justify-between px-3.5 py-2 text-xs border border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 cursor-pointer transition">
                            <span className="flex items-center gap-2 truncate">
                                <Camera className="w-4 h-4 text-slate-500 shrink-0" />
                                <span className="truncate">
                                    {photoFichier ? photoFichier.name : 'Choisir une image depuis votre appareil...'}
                                </span>
                            </span>
                            <span
                                style={{ color: '#E1A624' }}
                                className="font-semibold shrink-0 ml-2"
                            >
                                Parcourir
                            </span>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Nom complet
                        </label>
                        <input
                            type="text"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Adresse e-mail institutionnelle
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                            Téléphone
                        </label>
                        <input
                            type="text"
                            value={telephone}
                            onChange={(e) => setTelephone(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Champs affichés uniquement pour les rôles étudiants */}
                    {estProfilEtudiant && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Code Apogée
                                    </label>
                                    <input
                                        type="text"
                                        value={codeApogee}
                                        onChange={(e) => setCodeApogee(e.target.value)}
                                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1">
                                        Filière
                                    </label>
                                    <select
                                        value={filiere}
                                        onChange={(e) => setFiliere(e.target.value)}
                                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                                    >
                                        <option value="GLSID">GLSID (Génie Logiciel)</option>
                                        <option value="BDCC">BDCC (Big Data & Cloud)</option>
                                        <option value="GECSI">GECSI (Génie Électrique)</option>
                                        <option value="GIL">GIL (Génie Industriel)</option>
                                        <option value="GMSI">GMSI (Génie Mécanique)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                    Niveau d’études
                                </label>
                                <select
                                    value={niveau}
                                    onChange={(e) => setNiveau(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
                                >
                                    <option value="1ère année Cycle Ingénieur">1ère année Cycle Ingénieur</option>
                                    <option value="2ème année Cycle Ingénieur">2ème année Cycle Ingénieur</option>
                                    <option value="3ème année Cycle Ingénieur">3ème année Cycle Ingénieur</option>
                                </select>
                            </div>
                        </>
                    )}

                    <div className="pt-2 flex justify-end">
                        <button
                            type="submit"
                            style={{ backgroundColor: '#1E293B' }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                            className="px-4 py-2 rounded-xl text-white text-xs font-semibold transition cursor-pointer"
                        >
                            Enregistrer les modifications
                        </button>
                    </div>
                </form>

                {/* Formulaire Mot de passe */}
                <form
                    onSubmit={changerMotDePasse}
                    className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 flex flex-col justify-between"
                >
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                            <KeyRound className="w-4 h-4 text-blue-600" />
                            <h3 className="text-sm font-bold text-slate-900">
                                Sécurité & Mot de passe
                            </h3>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Mot de passe actuel
                            </label>
                            <input
                                type="password"
                                value={ancienMdp}
                                onChange={(e) => setAncienMdp(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                Nouveau mot de passe
                            </label>
                            <input
                                type="password"
                                value={nouveauMdp}
                                onChange={(e) => setNouveauMdp(e.target.value)}
                                placeholder="Minimum 8 caractères"
                                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                        <button
                            type="submit"
                            style={{ backgroundColor: '#1E293B' }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E1A624')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1E293B')}
                            className="px-4 py-2 rounded-xl text-white text-xs font-semibold transition cursor-pointer"
                        >
                            Mettre à jour le mot de passe
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}