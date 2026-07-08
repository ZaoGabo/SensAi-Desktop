# =============================================================================
# SensAi Desktop - Limpiar Archivos Temporales
# Elimina archivos temporales del usuario y del sistema para liberar espacio en disco
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "clean_temp_files"
            message = "Se requieren permisos de administrador para limpiar los archivos temporales del sistema"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $rutasTemp = @($env:TEMP, "C:\Windows\Temp")

    $bytesLiberados = 0
    $archivosEliminados = 0

    foreach ($ruta in $rutasTemp) {
        if (-not (Test-Path $ruta)) {
            continue
        }

        $archivos = Get-ChildItem -Path $ruta -Recurse -File -ErrorAction SilentlyContinue
        $medicion = $archivos | Measure-Object -Property Length -Sum

        if ($medicion.Sum) {
            $bytesLiberados += $medicion.Sum
        }
        if ($medicion.Count) {
            $archivosEliminados += $medicion.Count
        }

        Get-ChildItem -Path $ruta -Recurse -Force -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    }

    @{
        success = $true
        action  = "clean_temp_files"
        message = "Archivos temporales eliminados correctamente"
        data    = @{
            liberadoMB         = [math]::Round($bytesLiberados / 1MB, 1)
            archivosEliminados = $archivosEliminados
        }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "clean_temp_files"
        message = "Error al limpiar los archivos temporales"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
