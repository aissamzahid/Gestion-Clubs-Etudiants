<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use App\Support\AuditLogger;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $email = Str::lower((string) $this->string('email'));

        if (! Auth::attempt(['email' => $email, 'password' => $this->input('password')], $this->boolean('remember'))) {
            RateLimiter::hit($this->throttleKey());

            $existing = User::where('email', $email)->first();
            AuditLogger::log(
                action: 'CONNEXION_ECHOUEE',
                tableCible: 'utilisateurs',
                enregistrementId: $existing?->id,
                details: "Tentative de connexion échouée pour {$email}",
                utilisateurId: $existing?->id,
                request: $this
            );

            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        /** @var User $user */
        $user = Auth::user();

        if (! $user->isActive()) {
            AuditLogger::log(
                action: 'CONNEXION_BLOQUEE_INACTIF',
                tableCible: 'utilisateurs',
                enregistrementId: $user->id,
                details: "Tentative de connexion refusée (compte désactivé) pour {$user->email}",
                utilisateurId: $user->id,
                request: $this
            );

            Auth::guard('web')->logout();

            throw ValidationException::withMessages([
                'email' => 'Votre compte est désactivé. Veuillez contacter l\'administrateur.',
            ]);
        }

        $user->forceFill([
            'derniere_connexion' => now(),
        ])->save();

        AuditLogger::log(
            action: 'CONNEXION_REUSSIE',
            tableCible: 'utilisateurs',
            enregistrementId: $user->id,
            details: "Connexion réussie ({$user->role_code})",
            utilisateurId: $user->id,
            request: $this
        );

        RateLimiter::clear($this->throttleKey());
    }

    /**
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
