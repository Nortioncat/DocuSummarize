$source = "C:\Users\Protibha Pal\Documents\Projects\react\docu-summarize\backend"
$temp = "C:\Users\Protibha Pal\Documents\Projects\react\docu-summarize\temp_backend"
$destination = "C:\Users\Protibha Pal\Documents\Projects\react\docu-summarize\docu-summarize-backend.zip"

if (Test-Path -Path $temp) {
    Remove-Item -Path $temp -Recurse -Force
}

Copy-Item -Path $source -Destination $temp -Recurse -Force

$foldersToRemove = @("venv", "__pycache__", ".pytest_cache")
foreach ($folder in $foldersToRemove) {
    $pathToRemove = "$temp\$folder"
    if (Test-Path -Path $pathToRemove) {
        Remove-Item -Path $pathToRemove -Recurse -Force
    }
}

Get-ChildItem -Path $temp -Recurse -Directory -Filter "__pycache__" | Remove-Item -Recurse -Force

if (Test-Path -Path $destination) {
    Remove-Item -Path $destination -Force
}

Compress-Archive -Path "$temp\*" -DestinationPath $destination -Force

Remove-Item -Path $temp -Recurse -Force
Write-Host "Zipping completed."
