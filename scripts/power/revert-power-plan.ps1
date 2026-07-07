# =============================================================================
# SensAi Desktop - Revertir Plan de Energia
# Restaura el plan de energia anterior usando el estado previo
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
            action  = "revert_power_plan"
            message = "Se requieren permisos de administrador para cambiar el plan de energia"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json

    if (-not $estado.guid) {
        throw "El estado anterior no contiene un GUID de plan de energia valido"
    }

    # Verificar si el plan ya esta activo
    $planActivoRaw = powercfg /getactivescheme 2>$null
    $guidActual = ""
    if ($planActivoRaw -match ":\s*([a-f0-9\-]+)") {
        $guidActual = $Matches[1].Trim()
    }

    if ($guidActual -eq $estado.guid) {
        @{
            success = $true
            action  = "revert_power_plan"
            message = "El plan '$($estado.nombre)' ya esta activo. No se requieren cambios."
        } | ConvertTo-Json -Depth 5 -Compress
        exit 0
    }

    # Restaurar plan anterior
    powercfg /setactive $estado.guid 2>$null

    if ($LASTEXITCODE -ne 0) {
        throw "Error al restaurar el plan. Codigo de salida: $LASTEXITCODE"
    }

    @{
        success = $true
        action  = "revert_power_plan"
        message = "Plan de energia restaurado a '$($estado.nombre)' exitosamente"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_power_plan"
        message = "Error al revertir el plan de energia"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
