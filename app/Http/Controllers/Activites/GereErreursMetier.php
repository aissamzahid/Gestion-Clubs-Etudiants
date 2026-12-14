<?php

namespace App\Http\Controllers\Activites;

use App\Services\Activites\RegleMetierException;
use App\Support\AuditLogger;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;

/**
 * Exécute une action métier et revient sur la page avec un message flash :
 *  - succès                      → flash « success »
 *  - règle de gestion (service)   → flash « error »
 *  - SIGNAL SQLSTATE '45000'      → flash « error » (message du trigger / de la procédure)
 */
trait GereErreursMetier
{
    /**
     * @param string|callable(mixed): string $succes  message, ou fonction qui le construit à partir du résultat
     * @param array{0:string, 1:string, 2?:?int, 3?:?string}|null $audit  [action, table, id, détails]
     */
    protected function executer(callable $action, string|callable $succes, ?array $audit = null): RedirectResponse
    {
        try {
            $resultat = $action();
        } catch (RegleMetierException $e) {
            return back()->with('error', $e->getMessage());
        } catch (QueryException $e) {
            if (($e->errorInfo[0] ?? null) === '45000') {
                return back()->with('error', $e->errorInfo[2] ?? 'Règle de gestion non respectée.');
            }
            throw $e;
        }

        if ($audit) {
            // RG22 : traçabilité des actions critiques (journal d'audit d'Abdessamad)
            AuditLogger::log(
                action: $audit[0],
                tableCible: $audit[1],
                enregistrementId: $audit[2] ?? null,
                details: $audit[3] ?? null,
            );
        }

        $message = is_string($succes) ? $succes : $succes($resultat);

        return back()->with('success', $message);
    }
}
