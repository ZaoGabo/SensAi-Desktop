# =============================================================================
# SensAi Desktop - Revertir Servidores DNS
# Restaura la configuracion de DNS anterior de cada adaptador de red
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
            action  = "revert_optimize_dns"
            message = "Se requieren permisos de administrador para cambiar la configuracion de red"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $restaurados = 0

    foreach ($entrada in $estado) {
        if ($null -eq $entrada.serverAddresses -or $entrada.serverAddresses.Count -eq 0) {
            Set-DnsClientServerAddress -InterfaceIndex $entrada.interfaceIndex -ResetServerAddresses -ErrorAction SilentlyContinue
        } else {
            Set-DnsClientServerAddress -InterfaceIndex $entrada.interfaceIndex -ServerAddresses $entrada.serverAddresses -ErrorAction SilentlyContinue
        }
        $restaurados++
    }

    @{
        success = $true
        action  = "revert_optimize_dns"
        message = "Configuracion de DNS restaurada en $restaurados adaptador(es) de red"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_optimize_dns"
        message = "Error al revertir los servidores DNS"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
