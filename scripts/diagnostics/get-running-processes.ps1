# =============================================================================
# SensAi Desktop - Procesos en Ejecucion
# Lista los procesos con mayor consumo de CPU y memoria
# =============================================================================

try {
    $topCPU = Get-Process | Where-Object { $_.CPU -gt 0 } |
        Sort-Object CPU -Descending |
        Select-Object -First 15 |
        ForEach-Object {
            @{
                nombre    = $_.ProcessName
                pid       = $_.Id
                cpuSeg    = [math]::Round($_.CPU, 2)
                ramMB     = [math]::Round($_.WorkingSet64 / 1MB, 1)
                hilos     = $_.Threads.Count
                handles   = $_.HandleCount
            }
        }

    $topRAM = Get-Process |
        Sort-Object WorkingSet64 -Descending |
        Select-Object -First 15 |
        ForEach-Object {
            @{
                nombre    = $_.ProcessName
                pid       = $_.Id
                cpuSeg    = [math]::Round($_.CPU, 2)
                ramMB     = [math]::Round($_.WorkingSet64 / 1MB, 1)
                hilos     = $_.Threads.Count
                handles   = $_.HandleCount
            }
        }

    $totalProcesos = (Get-Process).Count
    $os = Get-CimInstance -ClassName Win32_OperatingSystem
    $ramUsadaPct = [math]::Round((1 - ($os.FreePhysicalMemory / $os.TotalVisibleMemorySize)) * 100, 1)

    $resultado = @{
        success = $true
        action  = "get_running_processes"
        message = "Procesos recopilados correctamente. Total: $totalProcesos procesos activos"
        data    = @{
            totalProcesos  = $totalProcesos
            usoRamPct      = $ramUsadaPct
            topPorCPU      = @($topCPU)
            topPorRAM      = @($topRAM)
            fechaConsulta  = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        }
    }

    $resultado | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "get_running_processes"
        message = "Error al recopilar los procesos en ejecucion"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
