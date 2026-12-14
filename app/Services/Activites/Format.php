<?php

namespace App\Services\Activites;

use DateTimeImmutable;

/**
 * Mise en forme des données pour les pages (dates en français, montants...).
 */
final class Format
{
    private const MOIS = [
        1 => 'Jan', 2 => 'Fév', 3 => 'Mars', 4 => 'Avr', 5 => 'Mai', 6 => 'Juin',
        7 => 'Juil', 8 => 'Août', 9 => 'Sept', 10 => 'Oct', 11 => 'Nov', 12 => 'Déc',
    ];

    /** '2027-03-24 08:30:00' → '24 Mars 2027' */
    public static function date(?string $dateTime): string
    {
        if (! $dateTime) {
            return '';
        }
        $d = new DateTimeImmutable($dateTime);

        return $d->format('d').' '.self::MOIS[(int) $d->format('n')].' '.$d->format('Y');
    }

    /** → '08:30 - 18:30' (ou '24 Mars 08:30 - 25 Mars 15:00' sur plusieurs jours) */
    public static function horaire(string $debut, string $fin): string
    {
        $d = new DateTimeImmutable($debut);
        $f = new DateTimeImmutable($fin);

        if ($d->format('Y-m-d') === $f->format('Y-m-d')) {
            return $d->format('H:i').' - '.$f->format('H:i');
        }

        return $d->format('H:i').' - '.self::date($fin).' '.$f->format('H:i');
    }

    /** '2027-03-24 08:30:00' → '2027-03-24T08:30:00' (pour JavaScript) */
    public static function iso(?string $dateTime): ?string
    {
        return $dateTime ? str_replace(' ', 'T', substr($dateTime, 0, 19)) : null;
    }

    /** 4500 → '4 500 MAD' */
    public static function mad(float|int|string|null $montant): string
    {
        return number_format((float) $montant, 0, ',', ' ').' MAD';
    }

    /** Mandat '2026-2027' → '2026/2027' (filtre « année » des pages d'historique) */
    public static function annee(?string $mandat): string
    {
        return $mandat ? str_replace('-', '/', $mandat) : '';
    }
}
