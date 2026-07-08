# =============================================================================
# SensAi Desktop - Revertir Optimizacion TCP (Algoritmo de Nagle)
# Restaura TcpAckFrequency y TCPNoDelay en las interfaces de red modificadas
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
            action  = "revert_disable_nagle"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $restauradas = 0

    foreach ($propiedad in $estado.PSObject.Properties) {
        $entrada = $propiedad.Value

        if (-not (Test-Path $entrada.ruta)) {
            continue
        }

        if ($entrada.existiaAckFrequency -and $null -ne $entrada.tcpAckFrequencyAnterior) {
            Set-ItemProperty -Path $entrada.ruta -Name "TcpAckFrequency" -Value $entrada.tcpAckFrequencyAnterior -Type DWord -Force
        } else {
            Remove-ItemProperty -Path $entrada.ruta -Name "TcpAckFrequency" -ErrorAction SilentlyContinue
        }

        if ($entrada.existiaNoDelay -and $null -ne $entrada.tcpNoDelayAnterior) {
            Set-ItemProperty -Path $entrada.ruta -Name "TCPNoDelay" -Value $entrada.tcpNoDelayAnterior -Type DWord -Force
        } else {
            Remove-ItemProperty -Path $entrada.ruta -Name "TCPNoDelay" -ErrorAction SilentlyContinue
        }

        $restauradas++
    }

    @{
        success = $true
        action  = "revert_disable_nagle"
        message = "Configuracion TCP restaurada en $restauradas interfaz(ces) de red"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_disable_nagle"
        message = "Error al revertir la configuracion TCP"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
