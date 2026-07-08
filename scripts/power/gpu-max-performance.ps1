# =============================================================================
# SensAi Desktop - Rendimiento Maximo de GPU (PCI Express)
# Desactiva el Link State Power Management de PCI Express para evitar throttling
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "gpu_max_performance"
            message = "Se requieren permisos de administrador para cambiar la configuracion de energia"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $guidSubgrupo = "501a4d13-42af-4429-9fd1-a8218c268e20"
    $guidAspm = "ee12f906-d277-404b-b6da-e5fa1a576df5"

    # Capturar valores actuales de ASPM (estado anterior)
    $consultaRaw = powercfg /query SCHEME_CURRENT $guidSubgrupo 2>$null
    $consultaTexto = $consultaRaw -join "`n"

    $patron = "(?s)Power Setting GUID:\s*$guidAspm.*?Current AC Power Setting Index:\s*(0x[0-9a-fA-F]+).*?Current DC Power Setting Index:\s*(0x[0-9a-fA-F]+)"

    if ($consultaTexto -notmatch $patron) {
        throw "No se pudo obtener el valor actual de PCI Express Link State Power Management mediante powercfg"
    }

    $acHexAnterior = $Matches[1]
    $dcHexAnterior = $Matches[2]

    # Desactivar ASPM (0 = Desactivado) en AC y DC
    powercfg /setacvalueindex SCHEME_CURRENT $guidSubgrupo $guidAspm 0 2>$null
    powercfg /setdcvalueindex SCHEME_CURRENT $guidSubgrupo $guidAspm 0 2>$null
    powercfg /setactive SCHEME_CURRENT 2>$null

    if ($LASTEXITCODE -ne 0) {
        throw "Error al aplicar el plan de energia. Codigo de salida: $LASTEXITCODE"
    }

    @{
        success       = $true
        action        = "gpu_max_performance"
        message       = "PCI Express Link State Power Management desactivado. Se reduce el throttling que puede limitar el rendimiento de la GPU y el almacenamiento."
        previousState = @{
            acHex = $acHexAnterior
            dcHex = $dcHexAnterior
        }
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "gpu_max_performance"
        message = "Error al configurar el rendimiento maximo de GPU"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
