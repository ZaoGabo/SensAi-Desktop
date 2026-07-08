# =============================================================================
# SensAi Desktop - Limpiar Cache de DNS
# Vacia la cache de resolucion DNS del sistema
# =============================================================================

try {
    if (Get-Command -Name Clear-DnsClientCache -ErrorAction SilentlyContinue) {
        Clear-DnsClientCache
    } else {
        ipconfig /flushdns | Out-Null
    }

    @{
        success = $true
        action  = "flush_dns_cache"
        message = "Cache de DNS limpiada correctamente"
        data    = @{
            fechaEjecucion = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "flush_dns_cache"
        message = "Error al limpiar la cache de DNS"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
