$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$outputDirectory = Join-Path $projectRoot "dist"
$resolvedRoot = [System.IO.Path]::GetFullPath($projectRoot)
$resolvedOutput = [System.IO.Path]::GetFullPath($outputDirectory)

if (-not $resolvedOutput.StartsWith($resolvedRoot + [System.IO.Path]::DirectorySeparatorChar)) {
    throw "Refusing to write outside the project directory."
}

if (Test-Path -LiteralPath $resolvedOutput) {
    Remove-Item -LiteralPath $resolvedOutput -Recurse -Force
}

New-Item -ItemType Directory -Path $resolvedOutput | Out-Null
Copy-Item -LiteralPath (Join-Path $projectRoot "assets") -Destination $resolvedOutput -Recurse
Copy-Item -LiteralPath (Join-Path $projectRoot "font") -Destination $resolvedOutput -Recurse
New-Item -ItemType Directory -Path (Join-Path $resolvedOutput "backend") | Out-Null
Copy-Item -LiteralPath (Join-Path $projectRoot "backend\firebaseconfig.js") -Destination (Join-Path $resolvedOutput "backend\firebaseconfig.js")
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot "env.js"))) { throw "env.js is missing. Run npm run build to generate it first." }
Copy-Item -LiteralPath (Join-Path $projectRoot "env.js") -Destination (Join-Path $resolvedOutput "env.js")

$htmlFiles = @("index.html", "homepage.html", "register.html", "mentor.html", "team.html", "success.html", "admin.html")
$scriptFiles = @("app.js", "admin.js", "success.js", "security.js", "sanitize.js")
$styleFiles = @("home.css", "admin.css", "mentor.css", "Untitled-1.css")

foreach ($file in $htmlFiles) {
    & npx.cmd --yes html-minifier-terser `
        --collapse-whitespace `
        --remove-comments `
        --remove-redundant-attributes `
        --remove-script-type-attributes `
        --remove-style-link-type-attributes `
        --minify-css true `
        --minify-js true `
        --output (Join-Path $resolvedOutput $file) `
        (Join-Path $projectRoot $file)
    if ($LASTEXITCODE -ne 0) { throw "Could not minify $file" }
}

foreach ($file in $scriptFiles) {
    & npx.cmd --yes terser (Join-Path $projectRoot $file) --compress --mangle --output (Join-Path $resolvedOutput $file)
    if ($LASTEXITCODE -ne 0) { throw "Could not minify $file" }
}

foreach ($file in $styleFiles) {
    & npx.cmd --yes clean-css-cli -O2 --output (Join-Path $resolvedOutput $file) (Join-Path $projectRoot $file)
    if ($LASTEXITCODE -ne 0) { throw "Could not minify $file" }
}

Write-Host "Production files created in: $resolvedOutput"
