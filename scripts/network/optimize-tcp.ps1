# =============================================================================
# SensAi Desktop - Optimizar TCP (Desactivar Algoritmo de Nagle)
# Desactiva el algoritmo de Nagle en las interfaces de red activas para reducir latencia
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_nagle"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $rutaBase = "HKLM:\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters\Interfaces"
    $interfaces = Get-ChildItem -Path $rutaBase -ErrorAction SilentlyContinue

    $estadoAnterior = @{}
    $modificadas = 0

    foreach ($interfaz in $interfaces) {
        $ruta = "$rutaBase\$($interfaz.PSChildName)"
        $propiedades = Get-ItemProperty -Path $ruta -ErrorAction SilentlyContinue

        $esActiva = ($null -ne $propiedades.DhcpIPAddress) -or ($null -ne $propiedades.IPAddress)
        if (-not $esActiva) {
            continue
        }

        $ackAnterior = $propiedades.TcpAckFrequency
        $noDelayAnterior = $propiedades.TCPNoDelay

        $estadoAnterior[$interfaz.PSChildName] = @{
            ruta                    = $ruta
            tcpAckFrequencyAnterior = $ackAnterior
            tcpNoDelayAnterior      = $noDelayAnterior
            existiaAckFrequency     = ($null -ne $ackAnterior)
            existiaNoDelay          = ($null -ne $noDelayAnterior)
        }

        Set-ItemProperty -Path $ruta -Name "TcpAckFrequency" -Value 1 -Type DWord -Force
        Set-ItemProperty -Path $ruta -Name "TCPNoDelay" -Value 1 -Type DWord -Force
        $modificadas++
    }

    @{
        success       = $true
        action        = "disable_nagle"
        message       = "Algoritmo de Nagle desactivado en $modificadas interfaz(ces) de red activa(s)"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_nagle"
        message = "Error al optimizar la configuracion TCP"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
