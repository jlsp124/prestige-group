param(
    [Parameter(Mandatory)] [string] $Clip,
    [Parameter(Mandatory)] [ValidatePattern('^[a-z0-9][a-z0-9-]*$')] [string] $Name,
    [ValidateRange(1, 60)] [int] $Fps = 25,
    [ValidateRange(0, 36000)] [double] $Start = 0,
    [ValidateRange(0, 36000)] [double] $End = 0,
    [ValidateRange(160, 1920)] [int] $Width = 800
)

$ErrorActionPreference = 'Stop'
if ($End -ne 0 -and $End -le $Start) { throw 'End must follow Start.' }

$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$localClip = (Get-Item -LiteralPath $Clip).FullName
$node = (Get-Command node.exe).Source
$ffmpeg = (Get-Command ffmpeg.exe).Source
$playwrightPath = (Get-Item -LiteralPath (Join-Path $projectRoot 'node_modules/playwright/index.mjs')).FullName
$playwrightUrl = ([Uri]($playwrightPath.Replace('\','/'))).AbsoluteUri
$captureRoot = Join-Path $projectRoot 'references/captures/reanimate'
New-Item -ItemType Directory -Path $captureRoot -Force | Out-Null

# The upstream frame script replaces PNGs in its output. Give each study a new folder.
$study = Join-Path $captureRoot $Name
if (Test-Path -LiteralPath $study) { throw "Choose a new study name. This study already exists: $study" }
$tool = Join-Path $study 'tool'
New-Item -ItemType Directory -Path $tool | Out-Null

$revision = '3f7a55a2986a84ca2173e86ee9127eefe31d046d'
$upstream = "https://raw.githubusercontent.com/NiazMorshed2007/reanimate/$revision/skills/reanimate/scripts"
$hashes = @{
    'frames.ts' = '52DEE2562900069C6814F830939B892D949BD59537929B3A6313F0695207015C'
    'lib.ts' = '1EC9F75DAB68894AC4C7F91197F13B80F1417BDAFFE1B7DFA1382918C913D680'
    'sheet.ts' = '6267C057D808EB8CFC68052FB7CA097834930A7AA995D7AFCCB1CD2A3D9C921C'
}
foreach ($filename in $hashes.Keys) {
    $destination = Join-Path $tool $filename
    Invoke-WebRequest -Uri "$upstream/$filename" -OutFile $destination
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $destination).Hash -ne $hashes[$filename]) {
        throw "Pinned Reanimate checksum mismatch for $filename. Nothing has been executed."
    }
}

# Adapt platform paths only. Node 24 runs the original TypeScript extraction logic.
$libPath = Join-Path $tool 'lib.ts'
$lib = [IO.File]::ReadAllText($libPath).Replace(
    '  const p = join(SCRIPTS_DIR, "node_modules", "ffmpeg-static", "ffmpeg");',
    '  const p = process.env.PRESTIGE_REANIMATE_FFMPEG || join(SCRIPTS_DIR, "node_modules", "ffmpeg-static", "ffmpeg");'
)
[IO.File]::WriteAllText($libPath, $lib)
$sheetPath = Join-Path $tool 'sheet.ts'
$sheet = [IO.File]::ReadAllText($sheetPath).Replace(
    'from "playwright"', ('from ' + (ConvertTo-Json -InputObject $playwrightUrl -Compress))
).Replace('await chromium.launch()', 'await chromium.launch({ channel: "chrome" })')
[IO.File]::WriteAllText($sheetPath, $sheet)

$env:PRESTIGE_REANIMATE_FFMPEG = $ffmpeg
$format = [Globalization.CultureInfo]::InvariantCulture
$frames = Join-Path $study 'frames'
$extractArgs = @('--in', $localClip, '--out', $frames, '--fps', $Fps, '--start', $Start.ToString($format), '--width', $Width)
if ($End -ne 0) { $extractArgs += @('--end', $End.ToString($format)) }
& $node --no-warnings (Join-Path $tool 'frames.ts') @extractArgs
if ($LASTEXITCODE -ne 0) { throw 'Reanimate frame extraction failed.' }
& $node --no-warnings $sheetPath filmstrip --frames $frames --out (Join-Path $study 'sheets') --width 240 --cols 6 --per-sheet 24
if ($LASTEXITCODE -ne 0) { throw 'Reanimate filmstrip rendering failed.' }

$evidence = Get-Content -LiteralPath (Join-Path $frames 'frames.json') -Raw | ConvertFrom-Json
Write-Output "Captured $($evidence.count) frames at $($evidence.fps) fps in $study. Filmstrip timestamps are relative to Start."
