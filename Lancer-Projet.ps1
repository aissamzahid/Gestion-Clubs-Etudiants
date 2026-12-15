param([int] $Port = 8000)

$ErrorActionPreference = 'Stop'
$projet = $PSScriptRoot
$mysqlDossier = Join-Path $projet 'storage/app/private/mysql-local'
$mysqlDonnees = Join-Path $mysqlDossier 'data'
$mysqlClient = Join-Path $mysqlDossier 'application.cnf'
$mysqlExe = 'C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqld.exe'
$php = Get-Command php.exe -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -First 1
if (-not $php -and (Test-Path -LiteralPath 'C:/xampp/php/php.exe')) {
    $php = 'C:/xampp/php/php.exe'
}
if (-not $php) {
    throw 'PHP est introuvable. Ajoutez le dossier de PHP au PATH.'
}

function Test-PortLocal([int] $numero) {
    $client = [System.Net.Sockets.TcpClient]::new()
    try {
        return $client.ConnectAsync('127.0.0.1', $numero).Wait(300) -and $client.Connected
    } catch {
        return $false
    } finally {
        $client.Dispose()
    }
}

if ((Test-Path -LiteralPath $mysqlClient) -and -not (Test-PortLocal 3307)) {
    $mysqlJournal = Join-Path $mysqlDossier 'mysql.err'
    $arguments = '--no-defaults --datadir="{0}" --log-error="{1}" --bind-address=127.0.0.1 --port=3307 --mysqlx=OFF --skip-log-bin --innodb-buffer-pool-size=64M --secure-file-priv=NULL' -f $mysqlDonnees, $mysqlJournal
    $serveurMysql = Start-Process -FilePath $mysqlExe -ArgumentList $arguments -WorkingDirectory $mysqlDossier -WindowStyle Hidden -PassThru
    for ($essai = 0; $essai -lt 30; $essai++) {
        if (Test-PortLocal 3307) { break }
        if ($serveurMysql.HasExited) { throw "MySQL s'est arrêté. Consultez $mysqlJournal." }
        Start-Sleep -Milliseconds 250
    }
    if (-not (Test-PortLocal 3307)) { throw "MySQL ne répond pas. Consultez $mysqlJournal." }
}

if (Test-PortLocal $Port) {
    $accueil = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$Port/" -TimeoutSec 8
    if ($accueil.Content.Contains('president.activites.store')) {
        Write-Output "Version complète déjà disponible sur http://127.0.0.1:$Port"
        exit 0
    }
    throw "Le port $Port est déjà occupé. Arrêtez l'ancien serveur Laravel ou lancez ce script avec -Port 8001."
}

Set-Location -LiteralPath $projet
& $php artisan serve --host=127.0.0.1 "--port=$Port" --tries=1
exit $LASTEXITCODE
