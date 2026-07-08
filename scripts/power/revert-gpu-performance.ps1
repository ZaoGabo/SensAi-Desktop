# =============================================================================
# SensAi Desktop - Revertir Rendimiento Maximo de GPU
# Restaura el Link State Power Management de PCI Express al estado anterior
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
            action  = "revert_gpu_performance"
            message = "Se requieren permisos de administrador para cambiar la configuracion de energia"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $guidSubgrupo = "501a4d13-42af-4429-9fd1-a8218c268e20"
    $guidAspm = "ee12f906-d277-404b-b6da-e5fa1a576df5"

    $acHex = $estado.acHex -replace '^0x', ''
    $dcHex = $estado.dcHex -replace '^0x', ''
    $acDec = [Convert]::ToInt32($acHex, 16)
    $dcDec = [Convert]::ToInt32($dcHex, 16)

    powercfg /setacvalueindex SCHEME_CURRENT $guidSubgrupo $guidAspm $acDec 2>$null
    powercfg /setdcvalueindex SCHEME_CURRENT $guidSubgrupo $guidAspm $dcDec 2>$null
    powercfg /setactive SCHEME_CURRENT 2>$null

    if ($LASTEXITCODE -ne 0) {
        throw "Error al restaurar el plan de energia. Codigo de salida: $LASTEXITCODE"
    }

    @{
        success = $true
        action  = "revert_gpu_performance"
        message = "PCI Express Link State Power Management restaurado correctamente al valor anterior"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_gpu_performance"
        message = "Error al revertir el rendimiento de GPU"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
