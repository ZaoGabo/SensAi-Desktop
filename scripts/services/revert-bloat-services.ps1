# =============================================================================
# SensAi Desktop - Revertir Servicios Deshabilitados
# Restaura servicios al estado anterior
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
            action  = "revert_bloat_services"
            message = "Se requieren permisos de administrador"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $restaurados = 0
    $errores = @()

    foreach ($propiedad in $estado.PSObject.Properties) {
        $svc = $propiedad.Value

        $servicio = Get-Service -Name $svc.nombre -ErrorAction SilentlyContinue
        if ($null -eq $servicio) {
            continue
        }

        try {
            # Mapear tipo de inicio
            $tipoInicio = switch ($svc.tipoInicio) {
                "Auto"     { "Automatic" }
                "Manual"   { "Manual" }
                "Disabled" { "Disabled" }
                default    { "Manual" }
            }

            Set-Service -Name $svc.nombre -StartupType $tipoInicio -ErrorAction Stop

            # Iniciar el servicio si estaba en ejecucion
            if ($svc.estado -eq "Running" -and $tipoInicio -ne "Disabled") {
                Start-Service -Name $svc.nombre -ErrorAction SilentlyContinue
            }

            $restaurados++
        } catch {
            $errores += "Error restaurando $($svc.nombre): $($_.Exception.Message)"
        }
    }

    $mensajeFinal = "Servicios restaurados: $restaurados"
    if ($errores.Count -gt 0) {
        $mensajeFinal += ". Errores: $($errores.Count)"
    }

    @{
        success = ($errores.Count -eq 0)
        action  = "revert_bloat_services"
        message = $mensajeFinal
        error   = if ($errores.Count -gt 0) { $errores -join "; " } else { $null }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_bloat_services"
        message = "Error al revertir servicios"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
