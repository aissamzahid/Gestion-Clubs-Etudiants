<?php

namespace App\Services\Activites;

use Illuminate\Support\Facades\DB;

/**
 * Périmètre de l'utilisateur connecté, déduit du schéma de Mustapha :
 *  - membre de bureau  : utilisateurs → etudiants → membres_bureau_club (mandat courant)
 *  - parrain/marraine  : utilisateurs → marraines_parrains → clubs
 */
class Perimetre
{
    public function mandatCourantId(): int
    {
        $id = DB::selectOne('SELECT id FROM mandats WHERE est_courant = 1 ORDER BY date_debut DESC LIMIT 1')?->id;

        if (! $id) {
            throw new RegleMetierException('Aucun mandat courant n’est défini (table mandats).');
        }

        return (int) $id;
    }

    /** Club dont l'utilisateur est membre actif du bureau pour le mandat courant */
    public function clubDuBureau(int $utilisateurId): ?object
    {
        return DB::selectOne(
            'SELECT c.id, c.nom, c.sigle, p.libelle AS poste
               FROM etudiants e
               JOIN membres_bureau_club mbc ON mbc.etudiant_id = e.id AND mbc.est_actif = 1
               JOIN mandats m ON m.id = mbc.mandat_id AND m.est_courant = 1
               JOIN clubs c ON c.id = mbc.club_id
               JOIN postes p ON p.id = mbc.poste_id
              WHERE e.utilisateur_id = ?
              ORDER BY p.niveau_hierarchique
              LIMIT 1',
            [$utilisateurId]
        );
    }

    public function exigerClubDuBureau(int $utilisateurId): object
    {
        return $this->clubDuBureau($utilisateurId)
            ?? throw new RegleMetierException('Votre compte n’est rattaché au bureau d’aucun club pour le mandat courant.');
    }

    /** @return list<int> Identifiants des clubs encadrés par ce parrain / cette marraine */
    public function clubsDuParrain(int $utilisateurId): array
    {
        return array_map(
            fn ($l) => (int) $l->id,
            DB::select(
                'SELECT c.id
                   FROM marraines_parrains mp
                   JOIN clubs c ON c.marraine_parrain_id = mp.id
                  WHERE mp.utilisateur_id = ?
                  ORDER BY c.nom',
                [$utilisateurId]
            )
        );
    }
}
