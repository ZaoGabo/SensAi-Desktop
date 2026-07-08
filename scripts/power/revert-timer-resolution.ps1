# =============================================================================
# SensAi Desktop - Revertir Resolucion de Temporizador Global
# Restaura el valor anterior de GlobalTimerResolutionRequests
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
            action  = "revert_timer_resolution"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json

    if ($estado.existia -and $null -ne $estado.valor) {
        if (-not (Test-Path $estado.ruta)) {
            New-Item -Path $estado.ruta -Force | Out-Null
        }
        Set-ItemProperty -Path $estado.ruta -Name $estado.nombre -Value $estado.valor -Type DWord -Force
    } else {
        Remove-ItemProperty -Path $estado.ruta -Name $estado.nombre -ErrorAction SilentlyContinue
    }

    @{
        success = $true
        action  = "revert_timer_resolution"
        message = "Resolucion de temporizador global restaurada correctamente"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_timer_resolution"
        message = "Error al revertir la resolucion de temporizador global"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
