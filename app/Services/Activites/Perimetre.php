<?php

namespace App\Services\Activites;

use Illuminate\Support\Collection;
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

    /** @return Collection<int, object> */
    public function clubsDuBureau(int $utilisateurId): Collection
    {
        return collect(DB::select(
            'SELECT c.id, c.nom, c.sigle, p.libelle AS poste, m.id AS mandat_id
               FROM etudiants e
               JOIN membres_bureau_club mbc ON mbc.etudiant_id = e.id AND mbc.est_actif = 1
               JOIN mandats m ON m.id = mbc.mandat_id AND m.est_courant = 1
               JOIN clubs c ON c.id = mbc.club_id
               JOIN postes p ON p.id = mbc.poste_id
              WHERE e.utilisateur_id = ?
              ORDER BY p.niveau_hierarchique, c.id',
            [$utilisateurId]
        ));
    }

    public function clubDuBureau(int $utilisateurId, ?int $clubId = null): ?object
    {
        $clubs = $this->clubsDuBureau($utilisateurId);
        if ($clubId !== null) {
            return $clubs->firstWhere('id', $clubId);
        }

        $clubActif = request()->hasSession() ? request()->session()->get('club_bureau_actif') : null;

        return $clubs->firstWhere('id', $clubActif) ?? $clubs->first();
    }

    public function exigerClubDuBureau(int $utilisateurId, ?int $clubId = null): object
    {
        return $this->clubDuBureau($utilisateurId, $clubId)
            ?? throw new RegleMetierException('Votre compte ne dispose pas d’une affectation de bureau active pour ce club et ce mandat.');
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
