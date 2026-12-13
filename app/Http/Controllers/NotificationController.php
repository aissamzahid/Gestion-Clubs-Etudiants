<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function markAsRead(Request $request, Notification $notification): RedirectResponse
    {
        if ((int) $notification->utilisateur_id !== (int) $request->user()->id) {
            abort(403);
        }

        $notification->update([
            'est_lu' => true,
            'date_lecture' => now(),
        ]);

        return back();
    }

    public function markAllAsRead(Request $request): RedirectResponse
    {
        $request->user()
            ->notificationsPortail()
            ->where('est_lu', false)
            ->update([
                'est_lu' => true,
                'date_lecture' => now(),
            ]);

        return back();
    }
}
