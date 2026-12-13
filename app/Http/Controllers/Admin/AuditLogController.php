<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JournalAudit;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $action = trim((string) $request->query('action', ''));

        $logs = JournalAudit::with('utilisateur.role')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('details', 'like', "%{$search}%")
                        ->orWhere('action', 'like', "%{$search}%")
                        ->orWhere('adresse_ip', 'like', "%{$search}%")
                        ->orWhereHas('utilisateur', function ($u) use ($search) {
                            $u->where('email', 'like', "%{$search}%")
                                ->orWhere('nom', 'like', "%{$search}%")
                                ->orWhere('prenom', 'like', "%{$search}%");
                        });
                });
            })
            ->when($action !== '', fn ($q) => $q->where('action', $action))
            ->latest('created_at')
            ->latest('id')
            ->limit(150)
            ->get()
            ->map(fn (JournalAudit $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'table_cible' => $log->table_cible,
                'enregistrement_id' => $log->enregistrement_id,
                'details' => $log->details,
                'adresse_ip' => $log->adresse_ip,
                'created_at' => $log->created_at?->format('d/m/Y H:i:s'),
                'utilisateur' => $log->utilisateur ? [
                    'name' => $log->utilisateur->name,
                    'email' => $log->utilisateur->email,
                    'role' => $log->utilisateur->role?->code,
                ] : null,
            ]);

        $actions = JournalAudit::select('action')
            ->distinct()
            ->orderBy('action')
            ->pluck('action');

        return Inertia::render('Admin/JournalAudit', [
            'logs' => $logs,
            'actions' => $actions,
            'filters' => [
                'q' => $search,
                'action' => $action,
            ],
        ]);
    }
}
