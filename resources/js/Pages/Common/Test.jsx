import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Calendar, Users, CheckCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import BadgeStatut from '@/Components/BadgeStatut';
import CardKPI from '@/Components/CardKPI';
import DataTable from '@/Components/DataTable';
import Modal from '@/Components/Modal';
import Tabs from '@/Components/Tabs';

const activitesMock = [
    { id: 1, titre: 'Compétition Inter-Écoles', date: '18/02/2027', statut: 'attente_parrain' },
    { id: 2, titre: 'Hackathon IoT', date: '05/03/2027', statut: 'approuvee' },
    { id: 3, titre: 'Journée Portes Ouvertes', date: '12/04/2027', statut: 'rejetee' },
];

export default function Test() {
    const [tab, setTab] = useState('demandes');
    const [modal, setModal] = useState(false);

    const columns = [
        { key: 'titre', label: 'Activité' },
        { key: 'date', label: 'Date' },
        { key: 'statut', label: 'Statut', render: (row) => <BadgeStatut statut={row.statut} /> },
    ];

    return (
        <AppLayout title="Test des composants">
            <Head title="Test" />

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <CardKPI titre="Activités" valeur="14" icone={Calendar} />
                <CardKPI titre="Membres" valeur="42" icone={Users} couleur="vert" />
                <CardKPI titre="Validées" valeur="9" icone={CheckCircle} couleur="orange" />
            </div>

            <Tabs
                tabs={[
                    { key: 'demandes', label: 'Demandes', badge: 2 },
                    { key: 'bilans', label: 'Bilans', badge: 1 },
                    { key: 'membres', label: 'Membres & Bureau' },
                ]}
                active={tab}
                onChange={setTab}
            />

            <div className="mt-4">
                <DataTable columns={columns} data={activitesMock} />
            </div>

            <button
                onClick={() => setModal(true)}
                className="mt-4 rounded-lg bg-enset-600 px-4 py-2 text-sm font-medium text-white hover:bg-enset-700"
            >
                Ouvrir la modale
            </button>

            <Modal
                show={modal}
                onClose={() => setModal(false)}
                title="Refuser la demande"
                footer={
                    <>
                        <button onClick={() => setModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                            Annuler
                        </button>
                        <button className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white">Refuser</button>
                    </>
                }
            >
                <textarea rows="4" placeholder="Motif du refus..." className="w-full rounded-lg border-slate-300 text-sm" />
            </Modal>
        </AppLayout>
    );
}