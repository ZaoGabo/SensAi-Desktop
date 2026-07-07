# =============================================================================
# SensAi Desktop - Deshabilitar Servicios Innecesarios
# Detiene y deshabilita servicios de Windows no esenciales para gaming
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_bloat_services"
            message = "Se requieren permisos de administrador para modificar servicios"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    # Lista de servicios no esenciales para gaming
    $serviciosObjetivo = @(
        @{ nombre = "DiagTrack";          descripcion = "Experiencias del usuario conectado y telemetria" },
        @{ nombre = "dmwappushservice";   descripcion = "Servicio de enrutamiento de mensajes push WAP" },
        @{ nombre = "MapsBroker";         descripcion = "Administrador de mapas descargados" },
        @{ nombre = "WSearch";            descripcion = "Windows Search (indexacion)" },
        @{ nombre = "SysMain";            descripcion = "Superfetch / SysMain" },
        @{ nombre = "TabletInputService"; descripcion = "Servicio de teclado tactil y panel de escritura" },
        @{ nombre = "WMPNetworkSvc";      descripcion = "Servicio de uso compartido de red del Reproductor de Windows Media" },
        @{ nombre = "XblAuthManager";     descripcion = "Administrador de autenticacion de Xbox Live" },
        @{ nombre = "XblGameSave";        descripcion = "Servicio de guardado de juegos de Xbox Live" },
        @{ nombre = "XboxNetApiSvc";      descripcion = "Servicio de red de Xbox Live" },
        @{ nombre = "XboxGipSvc";         descripcion = "Servicio de accesorios de Xbox" },
        @{ nombre = "Fax";                descripcion = "Servicio de fax" },
        @{ nombre = "RetailDemo";         descripcion = "Servicio de demostracion minorista" },
        @{ nombre = "lfsvc";              descripcion = "Servicio de geolocalizacion" }
    )

    $estadoAnterior = @{}
    $modificados = 0
    $omitidos = 0

    foreach ($svc in $serviciosObjetivo) {
        $servicio = Get-Service -Name $svc.nombre -ErrorAction SilentlyContinue

        if ($null -eq $servicio) {
            $omitidos++
            continue
        }

        # Capturar estado anterior
        $tipoInicio = (Get-CimInstance -ClassName Win32_Service -Filter "Name='$($svc.nombre)'" -ErrorAction SilentlyContinue).StartMode
        $estadoAnterior[$svc.nombre] = @{
            nombre      = $svc.nombre
            descripcion = $svc.descripcion
            estado      = $servicio.Status.ToString()
            tipoInicio  = $tipoInicio
        }

        # Solo modificar si no esta ya deshabilitado
        if ($tipoInicio -ne "Disabled") {
            # Detener el servicio si esta en ejecucion
            if ($servicio.Status -eq "Running") {
                Stop-Service -Name $svc.nombre -Force -ErrorAction SilentlyContinue
            }

            # Deshabilitar el servicio
            Set-Service -Name $svc.nombre -StartupType Disabled -ErrorAction SilentlyContinue
            $modificados++
        } else {
            $omitidos++
        }
    }

    @{
        success       = $true
        action        = "disable_bloat_services"
        message       = "Servicios innecesarios procesados. Deshabilitados: $modificados, ya deshabilitados u omitidos: $omitidos"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_bloat_services"
        message = "Error al deshabilitar servicios"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
