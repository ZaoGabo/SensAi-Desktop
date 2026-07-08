# =============================================================================
# SensAi Desktop - Deshabilitar Windows Search (Indexador)
# Detiene y deshabilita el servicio WSearch para reducir uso de disco/CPU en segundo plano
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_search_indexer"
            message = "Se requieren permisos de administrador para modificar servicios"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $nombreServicio = "WSearch"
    $servicio = Get-Service -Name $nombreServicio -ErrorAction SilentlyContinue

    if ($null -eq $servicio) {
        @{
            success = $false
            action  = "disable_search_indexer"
            message = "El servicio WSearch no fue encontrado en este sistema"
            error   = "Servicio no encontrado"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    # Capturar estado anterior
    $tipoInicio = (Get-CimInstance -ClassName Win32_Service -Filter "Name='$nombreServicio'" -ErrorAction SilentlyContinue).StartMode
    $estadoAnterior = @{
        estado     = $servicio.Status.ToString()
        tipoInicio = $tipoInicio
    }

    # Detener el servicio si esta en ejecucion
    if ($servicio.Status -eq "Running") {
        Stop-Service -Name $nombreServicio -Force -ErrorAction SilentlyContinue
    }

    # Deshabilitar el servicio
    Set-Service -Name $nombreServicio -StartupType Disabled -ErrorAction SilentlyContinue

    @{
        success       = $true
        action        = "disable_search_indexer"
        message       = "Servicio WSearch (Windows Search) detenido y deshabilitado correctamente"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_search_indexer"
        message = "Error al deshabilitar el servicio WSearch"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
