# =============================================================================
# SensAi Desktop - Limpiar Standby List de Memoria
# Libera la lista de espera (standby list) de memoria RAM mediante NtSetSystemInformation
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "clear_standby_list"
            message = "Se requieren permisos de administrador para limpiar la standby list"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $signature = @'
[DllImport("ntdll.dll")]
public static extern int NtSetSystemInformation(int InfoClass, IntPtr Info, int Length);
'@
    Add-Type -MemberDefinition $signature -Name NtDll -Namespace Win32Native

    $memPurgeStandbyList = 4
    $SystemMemoryListInformation = 0x50
    $handle = [IntPtr]::new($memPurgeStandbyList)
    $resultado = [Win32Native.NtDll]::NtSetSystemInformation($SystemMemoryListInformation, $handle, 4)

    if ($resultado -ne 0) {
        throw "NtSetSystemInformation devolvio un codigo de error: $resultado"
    }

    @{
        success = $true
        action  = "clear_standby_list"
        message = "Standby list de memoria limpiada correctamente"
        data    = @{
            mensaje = "Standby list limpiada"
        }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "clear_standby_list"
        message = "Error al limpiar la standby list de memoria"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
