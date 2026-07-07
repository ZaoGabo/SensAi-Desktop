# =============================================================================
# SensAi Desktop - Diagnostico del Sistema
# Recopila informacion de CPU, GPU, RAM, OS, disco, plan de energia y drivers
# =============================================================================

try {
    # --- CPU ---
    $cpu = Get-CimInstance -ClassName Win32_Processor | Select-Object -First 1
    $cpuInfo = @{
        nombre       = $cpu.Name.Trim()
        nucleos      = $cpu.NumberOfCores
        hilos        = $cpu.NumberOfLogicalProcessors
        velocidadMHz = $cpu.MaxClockSpeed
        arquitectura = switch ($cpu.AddressWidth) { 64 { "x64" } 32 { "x86" } default { "Desconocida" } }
    }

    # --- GPU ---
    $gpus = Get-CimInstance -ClassName Win32_VideoController | ForEach-Object {
        @{
            nombre      = $_.Name
            driver      = $_.DriverVersion
            fechaDriver = if ($_.DriverDate) { $_.DriverDate.ToString("yyyy-MM-dd") } else { "Desconocida" }
            ramMB       = [math]::Round($_.AdapterRAM / 1MB, 0)
            estado      = $_.Status
        }
    }

    # --- RAM ---
    $os = Get-CimInstance -ClassName Win32_OperatingSystem
    $ramModulos = Get-CimInstance -ClassName Win32_PhysicalMemory | ForEach-Object {
        @{
            capacidadGB = [math]::Round($_.Capacity / 1GB, 1)
            velocidad   = $_.Speed
            tipo        = switch ($_.SMBIOSMemoryType) {
                26 { "DDR4" }
                34 { "DDR5" }
                24 { "DDR3" }
                default { "Tipo $($_.SMBIOSMemoryType)" }
            }
            fabricante  = $_.Manufacturer
        }
    }
    $ramInfo = @{
        totalGB      = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
        disponibleGB = [math]::Round($os.FreePhysicalMemory / 1MB, 1)
        usadoPct     = [math]::Round((1 - ($os.FreePhysicalMemory / $os.TotalVisibleMemorySize)) * 100, 1)
        modulos      = @($ramModulos)
    }

    # --- Sistema Operativo ---
    $osInfo = @{
        nombre     = $os.Caption
        version    = $os.Version
        build      = (Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion" -ErrorAction SilentlyContinue).DisplayVersion
        arquitectura = $os.OSArchitecture
    }

    # --- Discos ---
    $discos = Get-CimInstance -ClassName Win32_LogicalDisk -Filter "DriveType=3" | ForEach-Object {
        @{
            unidad      = $_.DeviceID
            totalGB     = [math]::Round($_.Size / 1GB, 1)
            libreGB     = [math]::Round($_.FreeSpace / 1GB, 1)
            usadoPct    = if ($_.Size -gt 0) { [math]::Round((1 - ($_.FreeSpace / $_.Size)) * 100, 1) } else { 0 }
            sistemaArch = $_.FileSystem
        }
    }

    # --- Plan de Energia ---
    $planActivo = powercfg /getactivescheme 2>$null
    $planNombre = "Desconocido"
    $planGuid = "Desconocido"
    if ($planActivo -match ":\s*(.+?)\s*\((.+)\)") {
        $planGuid = $Matches[1].Trim()
        $planNombre = $Matches[2].Trim()
    }
    $planEnergia = @{
        nombre = $planNombre
        guid   = $planGuid
    }

    # --- Drivers Importantes ---
    $driversRed = Get-CimInstance -ClassName Win32_NetworkAdapterConfiguration -Filter "IPEnabled=True" | ForEach-Object {
        $adapter = Get-CimInstance -ClassName Win32_NetworkAdapter -Filter "Index=$($_.Index)" -ErrorAction SilentlyContinue
        @{
            nombre = $_.Description
            driver = if ($adapter) { $adapter.ServiceName } else { "Desconocido" }
            mac    = $_.MACAddress
        }
    }

    $resultado = @{
        success  = $true
        action   = "get_system_info"
        message  = "Informacion del sistema recopilada correctamente"
        data     = @{
            cpu          = $cpuInfo
            gpu          = @($gpus)
            ram          = $ramInfo
            os           = $osInfo
            discos       = @($discos)
            planEnergia  = $planEnergia
            redAdaptadores = @($driversRed)
            fechaConsulta  = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        }
    }

    $resultado | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "get_system_info"
        message = "Error al recopilar informacion del sistema"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
