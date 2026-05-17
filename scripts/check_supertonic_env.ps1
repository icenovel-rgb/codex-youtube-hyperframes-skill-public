param(
  [string]$ProjectRoot = (Get-Location).Path,
  [string]$PythonPath = ""
)

$ErrorActionPreference = "Stop"
$project = Resolve-Path $ProjectRoot
$venv = Join-Path $project ".venv-supertonic"
$result = [ordered]@{
  project_root = $project.Path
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
    $result.notes += "Supertonic is not importable in the project venv."
  }
} else {
  $result.notes += "Project .venv-supertonic is missing. Create it before local TTS."
}

$result | ConvertTo-Json -Depth 5