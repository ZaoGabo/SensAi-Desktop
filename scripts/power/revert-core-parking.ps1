# =============================================================================
# SensAi Desktop - Revertir Core Parking
# Restaura la configuracion de estacionamiento de nucleos al estado anterior
# =============================================================================
param(
    [Parameter(Mandatory = $true)]
    [string]$PreviousState
)

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "revert_core_parking"
            message = "Se requieren permisos de administrador para cambiar la configuracion de energia"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $guidCoreParking = "0cc5b647-c1df-4637-891a-dec35c318583"

    $acHex = $estado.acHex -replace '^0x', ''
    $dcHex = $estado.dcHex -replace '^0x', ''
    $acDec = [Convert]::ToInt32($acHex, 16)
    $dcDec = [Convert]::ToInt32($dcHex, 16)

    powercfg /setacvalueindex SCHEME_CURRENT SUB_PROCESSOR $guidCoreParking $acDec 2>$null
    powercfg /setdcvalueindex SCHEME_CURRENT SUB_PROCESSOR $guidCoreParking $dcDec 2>$null
    powercfg /setactive SCHEME_CURRENT 2>$null

    if ($LASTEXITCODE -ne 0) {
        throw "Error al restaurar el plan de energia. Codigo de salida: $LASTEXITCODE"
    }

    @{
        success = $true
        action  = "revert_core_parking"
        message = "Core parking restaurado correctamente al valor anterior"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_core_parking"
        message = "Error al revertir el core parking"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
