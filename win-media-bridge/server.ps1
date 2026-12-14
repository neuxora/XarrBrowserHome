$ErrorActionPreference = "SilentlyContinue"
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Windows.Forms

function Get-BatteryInfo {
  try {
    $ps = [System.Windows.Forms.SystemInformation]::PowerStatus
    $noBatt = ($ps.BatteryChargeStatus -band [System.Windows.Forms.BatteryChargeStatus]::NoSystemBattery) -ne 0
    if ($noBatt) {
      return @{ present = $false; percent = 100; charging = $true }
    }
    $pct = [math]::Round($ps.BatteryLifePercent * 100)
    if ($pct -lt 0) { $pct = 0 }
    if ($pct -gt 100) { $pct = 100 }
    $charging = ($ps.PowerLineStatus -eq [System.Windows.Forms.PowerLineStatus]::Online) -or (($ps.BatteryChargeStatus -band [System.Windows.Forms.BatteryChargeStatus]::Charging) -ne 0)
    return @{ present = $true; percent = [int]$pct; charging = [bool]$charging }
  } catch {
    return @{ present = $false; percent = 100; charging = $true }
  }
}

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq "AsTask" -and
  $_.GetParameters().Count -eq 1 -and
  $_.GetParameters()[0].ParameterType.Name -like "IAsyncOperation*" -and
  $_.IsGenericMethod
})[0]

function Await-WinRT($WinRtTask, $ResultType) {
  if (-not $WinRtTask) { return $null }
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(3000) | Out-Null
  if ($netTask.IsCompleted -and -not $netTask.IsFaulted) { return $netTask.Result }
  return $null
}

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null

$mgr = Await-WinRT ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

$script:lastThumbKey = ""
$script:lastThumbData = ""

$script:asStreamMethod = ([System.IO.WindowsRuntimeStreamExtensions].GetMethods() | Where-Object {
  $_.Name -eq "AsStream" -and $_.GetParameters().Count -eq 1
})[0]

function Get-ThumbnailDataUrl($thumbRef, $cacheKey) {
  if ($cacheKey -eq $script:lastThumbKey -and $script:lastThumbData) {
    return $script:lastThumbData
  }
  $script:lastThumbKey = $cacheKey
  $script:lastThumbData = ""
  if (-not $thumbRef) { return "" }
  try {
    $rtStream = Await-WinRT ($thumbRef.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
    if (-not $rtStream) { return "" }
    $netStream = $script:asStreamMethod.Invoke($null, @($rtStream))
    if (-not $netStream) { return "" }
    $ms = New-Object System.IO.MemoryStream
    $netStream.CopyTo($ms)
    $bytes = $ms.ToArray()
    $ms.Dispose()
    $netStream.Dispose()
    if ($bytes.Length -le 0 -or $bytes.Length -gt 3145728) { return "" }
    $ct = "image/jpeg"
    if ($bytes.Length -ge 4 -and $bytes[0] -eq 137 -and $bytes[1] -eq 80) { $ct = "image/png" }
    elseif ($bytes.Length -ge 4 -and $bytes[0] -eq 82 -and $bytes[1] -eq 73) { $ct = "image/webp" }
    $b64 = [Convert]::ToBase64String($bytes)
    $script:lastThumbData = "data:$ct;base64,$b64"
    return $script:lastThumbData
  } catch {
    return ""
  }
}

function Format-AppName($rawId) {
  if (-not $rawId) { return "Windows" }
  $clean = ($rawId -split "!" | Select-Object -First 1) -replace "\.exe$", ""
  if ($clean -match "Spotify") { return "Spotify" }
  if ($clean -match "ytm") { return "YouTube Music" }
  if ($clean -match "brave") { return "Brave" }
  if ($clean -match "chrome") { return "Chrome" }
  if ($clean -match "msedge") { return "Edge" }
  if ($clean -match "AppleMusic") { return "Apple Music" }
  if ($clean -match "vlc") { return "VLC" }
  return $clean
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:47821/")
try {
  $listener.Start()
} catch {
  exit 0
}

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    $res.Headers.Add("Access-Control-Allow-Origin", "*")
    $res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    $res.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
    $res.Headers.Add("Cache-Control", "no-store")

    if ($req.HttpMethod -eq "OPTIONS") {
      $res.StatusCode = 204
      $res.Close()
      continue
    }

    $path = $req.Url.AbsolutePath.ToLowerInvariant()
    $payload = @{ active = $false }

    $sess = if ($mgr) { $mgr.GetCurrentSession() } else { $null }

    if ($path -eq "/control" -and $req.HttpMethod -eq "POST") {
      $action = $req.QueryString["action"]
      $ok = $false
      if ($sess) {
        switch ($action) {
          "playpause" { $ok = [bool](Await-WinRT ($sess.TryTogglePlayPauseAsync()) ([bool])) }
          "next"      { $ok = [bool](Await-WinRT ($sess.TrySkipNextAsync()) ([bool])) }
          "prev"      { $ok = [bool](Await-WinRT ($sess.TrySkipPreviousAsync()) ([bool])) }
        }
      }
      $payload = @{ ok = $ok }
    } elseif ($path -eq "/now-playing") {
      $payload["battery"] = (Get-BatteryInfo)
      if ($sess) {
        $info = $sess.GetPlaybackInfo()
        $status = if ($info) { $info.PlaybackStatus.ToString() } else { "Closed" }
        if ($status -eq "Playing" -or $status -eq "Paused") {
          $props = Await-WinRT ($sess.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
          $title = if ($props -and $props.Title) { $props.Title } else { "" }
          $artist = if ($props -and $props.Artist) { $props.Artist } else { "" }
          if ($title) {
            $cacheKey = "$title|$artist|$($sess.SourceAppUserModelId)"
            $thumb = Get-ThumbnailDataUrl $props.Thumbnail $cacheKey
            $posSec = 0.0
            $durSec = 0.0
            try {
              $tl = $sess.GetTimelineProperties()
              if ($tl) {
                $durSec = [math]::Round($tl.EndTime.TotalSeconds, 2)
                $posSec = $tl.Position.TotalSeconds
                if ($status -eq "Playing" -and $tl.LastUpdatedTime.Year -gt 2000) {
                  $elapsed = ([DateTimeOffset]::UtcNow - $tl.LastUpdatedTime).TotalSeconds
                  if ($elapsed -gt 0 -and $elapsed -lt 3600) {
                    $posSec = $posSec + $elapsed
                  }
                }
                if ($durSec -gt 0 -and $posSec -gt $durSec) { $posSec = $durSec }
                if ($posSec -lt 0) { $posSec = 0 }
                $posSec = [math]::Round($posSec, 2)
              }
            } catch {}
            $payload = @{
              active    = $true
              status    = $status
              title     = $title
              artist    = $artist
              app       = (Format-AppName $sess.SourceAppUserModelId)
              position  = $posSec
              duration  = $durSec
              thumbnail = $thumb
              battery   = (Get-BatteryInfo)
            }
          }
        }
      }
    }

    $json = $payload | ConvertTo-Json -Compress
    $buf = [System.Text.Encoding]::UTF8.GetBytes($json)
    $res.ContentType = "application/json; charset=utf-8"
    $res.ContentLength64 = $buf.Length
    $res.OutputStream.Write($buf, 0, $buf.Length)
    $res.Close()
  } catch {
    # Keep serving cleanly
  }
}
