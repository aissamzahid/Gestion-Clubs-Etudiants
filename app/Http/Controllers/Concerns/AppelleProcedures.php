<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Database\QueryException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;

/**
 * Appelle une procédure stockée et transforme les erreurs métier de MySQL
 * (SIGNAL SQLSTATE '45000') en réponses JSON avec le bon code HTTP :
 *   'INTROUVABLE: ...' -> 404
 *   'CONFLIT: ...'     -> 409
 *   autre message      -> 422
 */
trait AppelleProcedures
{
    /** Procédure sans résultat (soumettre, décider, annuler...) */
    protected function executer(string $procedure, array $params): void
    {
        $this->avecGestionErreurs(fn () => DB::transaction(
            fn () => DB::statement($this->sqlCall($procedure, $params), array_values($params))
        ));
    }

    /** Procédure qui renvoie des lignes (reserver_salle, salles_disponibles) */
    protected function selectionner(string $procedure, array $params): array
    {
        return $this->avecGestionErreurs(fn () => DB::transaction(
            fn () => DB::select($this->sqlCall($procedure, $params), array_values($params))
        ));
    }

    private function sqlCall(string $procedure, array $params): string
    {
        if (! preg_match('/^[a-z_]+$/', $procedure)) {
            throw new \InvalidArgumentException('Nom de procedure invalide');
        }

        $marqueurs = implode(', ', array_fill(0, count($params), '?'));

        return "CALL {$procedure}({$marqueurs})";
    }

    /** Utilisable aussi autour d'un create()/update() Eloquent (les triggers peuvent refuser) */
    protected function avecGestionErreurs(callable $action): mixed
    {
        try {
            return $action();
        } catch (QueryException $e) {
            $sqlState = $e->errorInfo[0] ?? null;
            $code     = $e->errorInfo[1] ?? null;
            $message  = $e->errorInfo[2] ?? 'Erreur de base de donnees';

            // Erreur métier levée par un trigger ou une procédure
            if ($sqlState === '45000') {
                [$http, $message] = match (true) {
                    str_starts_with($message, 'INTROUVABLE:') => [404, substr($message, 12)],
                    str_starts_with($message, 'CONFLIT:')     => [409, substr($message, 8)],
                    default                                    => [422, $message],
                };

                throw new HttpResponseException(
                    response()->json(['message' => trim($message)], $http)
                );
            }

            // Contrainte CHECK (MySQL 3819 / MariaDB 4025) ou clé étrangère (1452)
            if (in_array($code, [3819, 4025, 1452], true)) {
                throw new HttpResponseException(
                    response()->json(['message' => 'Donnees invalides : ' . $message], 422)
                );
            }

            throw $e;
        }
    }
}
