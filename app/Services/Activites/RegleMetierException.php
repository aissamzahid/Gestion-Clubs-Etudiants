<?php

namespace App\Services\Activites;

use RuntimeException;

/**
 * Règle de gestion non respectée (message affichable tel quel à l'utilisateur).
 */
class RegleMetierException extends RuntimeException
{
}
