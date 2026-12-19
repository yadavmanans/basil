$Port = 4173
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Basil Hospitality is available at http://localhost:$Port"
Push-Location $Root
try {
    python -m http.server $Port
}
finally {
    Pop-Location
}
