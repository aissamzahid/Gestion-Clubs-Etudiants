<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

/**
 * Exécute un fichier .sql écrit pour le client mysql (avec DELIMITER $$)
 * depuis une migration Laravel.
 *
 * PDO ne comprend pas la commande DELIMITER : on découpe donc nous-mêmes
 * le fichier en instructions, comme le ferait le client mysql.
 * Les lignes de commentaire "-- ..." sont ignorées.
 */
class SqlFile
{
    /**
     * @return string[] Liste des instructions SQL du fichier, sans délimiteur final.
     */
    public static function statements(string $path): array
    {
        $delimiter  = ';';
        $buffer     = '';
        $statements = [];

        foreach (preg_split('/\R/', file_get_contents($path)) as $line) {
            $trimmed = trim($line);

            if ($trimmed === '' && $buffer === '') {
                continue;
            }
            if (str_starts_with($trimmed, '--')) {
                continue;
            }
            if (preg_match('/^DELIMITER\s+(\S+)$/i', $trimmed, $m)) {
                $delimiter = $m[1];
                continue;
            }

            $buffer .= $line . "\n";

            if (str_ends_with(rtrim($line), $delimiter)) {
                $sql = trim(substr(rtrim($buffer), 0, -strlen($delimiter)));
                if ($sql !== '') {
                    $statements[] = $sql;
                }
                $buffer = '';
            }
        }

        if (trim($buffer) !== '') {
            $statements[] = trim($buffer);
        }

        return $statements;
    }

    public static function run(string $path): void
    {
        foreach (self::statements($path) as $sql) {
            DB::unprepared($sql);
        }
    }
}
