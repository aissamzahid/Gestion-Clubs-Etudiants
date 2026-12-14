<?php

namespace App\Services\Activites;

/**
 * Référentiel du workflow des activités (statut_workflow de la table `activites`).
 *
 * Étapes (RG12 → RG15) :
 *   BROUILLON → EN_ATTENTE_PARRAIN → VALIDEE_PARRAIN → AVIS_ADE_ENVOYE
 *   → DEPOSEE_BOITE_ACTIVITES → TRANSMISE_VICE_DIRECTEUR → VALIDEE_DEFINITIVE
 *   → REALISEE → ARCHIVEE      (+ REFUSEE / ANNULEE)
 */
final class Workflow
{
    public const ETAPE_1 = 'ETAPE_1_PARRAIN';
    public const ETAPE_2 = 'ETAPE_2_ADE';
    public const ETAPE_3 = 'ETAPE_3_RESPONSABLE_VE';
    public const ETAPE_4_VD = 'ETAPE_4_VICE_DIRECTEUR';
    public const ETAPE_4_SG = 'ETAPE_4_SECRETAIRE_GENERALE';

    /** Statut attendu de l'activité pour qu'une étape puisse statuer */
    public const STATUT_ATTENDU = [
        self::ETAPE_1 => 'EN_ATTENTE_PARRAIN',
        self::ETAPE_2 => 'VALIDEE_PARRAIN',
        self::ETAPE_3 => 'AVIS_ADE_ENVOYE',
        self::ETAPE_4_VD => 'TRANSMISE_VICE_DIRECTEUR',
        self::ETAPE_4_SG => 'TRANSMISE_VICE_DIRECTEUR',
    ];

    /** Décisions possibles à chaque étape */
    public const DECISIONS = [
        self::ETAPE_1 => ['VALIDEE', 'REFUSEE', 'A_REVOIR'],
        self::ETAPE_2 => ['AVISE', 'REFUSEE', 'A_REVOIR'],
        self::ETAPE_3 => ['VALIDEE', 'REFUSEE', 'A_REVOIR'],
        self::ETAPE_4_VD => ['VALIDEE', 'REFUSEE'],
        self::ETAPE_4_SG => ['VALIDEE', 'REFUSEE'],
    ];

    /** Statuts dans lesquels le club peut encore annuler sa demande */
    public const ANNULABLES = [
        'BROUILLON', 'EN_ATTENTE_PARRAIN', 'VALIDEE_PARRAIN', 'AVIS_ADE_ENVOYE',
        'DEPOSEE_BOITE_ACTIVITES', 'TRANSMISE_VICE_DIRECTEUR', 'VALIDEE_DEFINITIVE',
    ];

    /** Statuts « en cours de validation » */
    public const EN_COURS = [
        'EN_ATTENTE_PARRAIN', 'VALIDEE_PARRAIN', 'AVIS_ADE_ENVOYE',
        'DEPOSEE_BOITE_ACTIVITES', 'TRANSMISE_VICE_DIRECTEUR',
    ];

    /** Statuts officiellement validés (visibles comme « approuvés ») */
    public const VALIDES = ['VALIDEE_DEFINITIVE', 'REALISEE', 'ARCHIVEE'];

    /**
     * Correspondance statut SQL → affichage dans les pages React.
     *   libelle     : texte lisible
     *   progression : barre de progression (tableau de bord du club)
     *   badge       : clé du composant BadgeStatut
     *   fiche       : clé de la frise d'étapes de FicheActivite
     */
    private const AFFICHAGE = [
        'BROUILLON' => ['Brouillon', 0, 'brouillon', 'brouillon'],
        'EN_ATTENTE_PARRAIN' => ['En attente de l’avis du Parrain / de la Marraine', 20, 'en_attente_parrain', 'attente_parrain'],
        'VALIDEE_PARRAIN' => ['Validée par le Parrain • En attente de l’avis ADE', 40, 'en_attente_ade', 'attente_ade'],
        'AVIS_ADE_ENVOYE' => ['Avis ADE reçu • Dépôt du dossier papier', 60, 'en_attente_vie_est', 'attente_vie'],
        'DEPOSEE_BOITE_ACTIVITES' => ['Dossier déposé • Vérification Vie Estudiantine', 70, 'en_attente_vie_est', 'attente_vie'],
        'TRANSMISE_VICE_DIRECTEUR' => ['Transmise au Vice-Directeur • Salle et validation finale', 85, 'en_attente_salle', 'attente_logistique'],
        'VALIDEE_DEFINITIVE' => ['Validée définitivement (VD + SG)', 100, 'valide', 'approuvee'],
        'REALISEE' => ['Réalisée • Bilan en attente de visa', 100, 'valide', 'realisee'],
        'ARCHIVEE' => ['Bilan visé • Activité archivée', 100, 'cloture', 'cloturee'],
        'REFUSEE' => ['Refusée', 100, 'refuse', 'rejetee'],
        'ANNULEE' => ['Annulée', 100, 'refuse', 'annulee'],
    ];

    public const LIBELLES_ETAPES = [
        self::ETAPE_1 => 'Parrain / Marraine',
        self::ETAPE_2 => 'ADE',
        self::ETAPE_3 => 'Responsable Vie Estudiantine',
        self::ETAPE_4_VD => 'Vice-Directeur',
        self::ETAPE_4_SG => 'Secrétaire Générale',
    ];

    public const LIBELLES_DECISIONS = [
        'VALIDEE' => 'Validée',
        'AVISE' => 'Avis favorable',
        'REFUSEE' => 'Refusée',
        'A_REVOIR' => 'Modification demandée',
        'EN_ATTENTE' => 'En attente',
    ];

    public static function libelle(string $statut): string
    {
        return self::AFFICHAGE[$statut][0] ?? $statut;
    }

    public static function progression(string $statut): int
    {
        return self::AFFICHAGE[$statut][1] ?? 0;
    }

    public static function badge(string $statut): string
    {
        return self::AFFICHAGE[$statut][2] ?? 'brouillon';
    }

    public static function cleFiche(string $statut): string
    {
        return self::AFFICHAGE[$statut][3] ?? 'brouillon';
    }
}
