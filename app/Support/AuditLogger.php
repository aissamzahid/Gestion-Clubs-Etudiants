<?php

namespace App\Support;

use App\Models\JournalAudit;
use Illuminate\Http\Request;

class AuditLogger
{
    public static function log(
        string $action,
        string $tableCible,
        ?int $enregistrementId = null,
        ?string $details = null,
        ?int $utilisateurId = null,
        ?Request $request = null
    ): JournalAudit {
        $req = $request ?? request();
        $userId = $utilisateurId ?? $req?->user()?->id;

        return JournalAudit::create([
            'utilisateur_id' => $userId,
            'action' => $action,
            'table_cible' => $tableCible,
            'enregistrement_id' => $enregistrementId,
            'details' => $details,
            'adresse_ip' => $req?->ip(),
            'created_at' => now(),
        ]);
    }
}
