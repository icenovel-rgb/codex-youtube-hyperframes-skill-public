param(
  [string]$ProjectRoot = (Get-Location).Path,
  [string]$ToolRoot = "",
  [string]$PythonPath = ""
)

$ErrorActionPreference = "Stop"
$project = Resolve-Path $ProjectRoot
$skillRoot = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
if (!$ToolRoot) {
  $ToolRoot = Join-Path $skillRoot ".tool-env\supertonic"
}
$toolRootResolved = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($ToolRoot)
$venv = Join-Path $toolRootResolved ".venv"

$result = [ordered]@{
  project_root = $project.Path
  tool_root = $toolRootResolved
  venv_path = $venv
  python_found = $false
  venv_exists = Test-Path (Join-Path $venv "Scripts\python.exe")
  supertonic_import_ok = $false
  notes = @()
}

if ($PythonPath -and (Test-Path $PythonPath)) {
  $python = $PythonPath
} else {
  $candidates = @(
    (Join-Path $venv "Scripts\python.exe"),
    (Join-Path $env:LOCALAPPDATA "Programs\Python\Python311\python.exe"),
    "python"
  )
  $python = $candidates | Where-Object { $_ -eq "python" -or (Test-Path $_) } | Select-Object -First 1
}

if ($python) {
  try {
    & $python --version | Out-Null
    $result.python_found = $true
  } catch {
    $result.notes += "Python command exists but failed to run."
  }
}

if ($result.venv_exists) {
  $venvPython = Join-Path $venv "Scripts\python.exe"
  try {
    & $venvPython -c "import supertonic; print('ok')" | Out-Null
    $result.supertonic_import_ok = $true
  } catch {
    $result.notes += "Supertonic is not importable in the shared tool venv."
  }
} else {
  $result.notes += "Shared Supertonic tool venv is missing. Create it once before local TTS."
}

$result | ConvertTo-Json -Depth 5
