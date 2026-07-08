# =============================================================================
# SensAi Desktop - Desactivar Core Parking
# Desactiva el estacionamiento de nucleos de CPU para maximo rendimiento
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_core_parking"
            message = "Se requieren permisos de administrador para cambiar la configuracion de energia"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $guidCoreParking = "0cc5b647-c1df-4637-891a-dec35c318583"

    # Capturar valores actuales de Core Parking (estado anterior)
    $consultaRaw = powercfg /query SCHEME_CURRENT SUB_PROCESSOR 2>$null
    $consultaTexto = $consultaRaw -join "`n"

    $patron = "(?s)Power Setting GUID:\s*$guidCoreParking.*?Current AC Power Setting Index:\s*(0x[0-9a-fA-F]+).*?Current DC Power Setting Index:\s*(0x[0-9a-fA-F]+)"

    if ($consultaTexto -notmatch $patron) {
        throw "No se pudo obtener el valor actual de Core Parking mediante powercfg"
    }

    $acHexAnterior = $Matches[1]
    $dcHexAnterior = $Matches[2]

    # Establecer Core Parking al 100% (deshabilitado) en AC y DC
    powercfg /setacvalueindex SCHEME_CURRENT SUB_PROCESSOR $guidCoreParking 100 2>$null
    powercfg /setdcvalueindex SCHEME_CURRENT SUB_PROCESSOR $guidCoreParking 100 2>$null
    powercfg /setactive SCHEME_CURRENT 2>$null

    if ($LASTEXITCODE -ne 0) {
        throw "Error al aplicar el plan de energia. Codigo de salida: $LASTEXITCODE"
    }

    @{
        success       = $true
        action        = "disable_core_parking"
        message       = "Core parking desactivado correctamente. Todos los nucleos de CPU estaran disponibles."
        previousState = @{
            acHex = $acHexAnterior
            dcHex = $dcHexAnterior
        }
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_core_parking"
        message = "Error al desactivar el core parking"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
