# =============================================================================
# SensAi Desktop - Configurar Servidores DNS (Cloudflare)
# Cambia el DNS de los adaptadores de red activos a Cloudflare (1.1.1.1 / 1.0.0.1)
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "optimize_dns"
            message = "Se requieren permisos de administrador para cambiar la configuracion de red"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $adaptadoresActivos = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' }

    $estadoAnterior = @()
    $modificados = 0

    foreach ($adaptador in $adaptadoresActivos) {
        $configuracionActual = Get-DnsClientServerAddress -InterfaceIndex $adaptador.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue

        $estadoAnterior += @{
            interfaceIndex  = $adaptador.ifIndex
            interfaceAlias  = $adaptador.InterfaceAlias
            serverAddresses = @($configuracionActual.ServerAddresses)
        }

        Set-DnsClientServerAddress -InterfaceIndex $adaptador.ifIndex -ServerAddresses ("1.1.1.1", "1.0.0.1") -ErrorAction Stop
        $modificados++
    }

    @{
        success       = $true
        action        = "optimize_dns"
        message       = "DNS configurado a Cloudflare (1.1.1.1 / 1.0.0.1) en $modificados adaptador(es) de red"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "optimize_dns"
        message = "Error al configurar los servidores DNS"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
