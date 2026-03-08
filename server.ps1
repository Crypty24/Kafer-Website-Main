$listener = New-Object System.Net.HttpListener
try {
    $listener.Prefixes.Add("http://localhost:8082/")
    $listener.Start()
    Write-Host "Listening on http://localhost:8082/"
} catch {
    Write-Error "Failed to start listener: $_"
    exit 1
}

try {
    while ($listener.IsListening) {
        # Write-Host "Waiting for request..."
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        try {
            $path = $request.Url.LocalPath
            Write-Host "Request: $path"
            if ($path -eq "/") { $path = "/index.html" }
            
            # Sanitize path to prevent directory traversal
            $path = $path.TrimStart('/')
            if ($path -match "\.\.") {
                $response.StatusCode = 403
                $response.Close()
                continue
            }

            $filePath = Join-Path $PWD $path
            
            if (Test-Path $filePath -PathType Leaf) {
                $content = [System.IO.File]::ReadAllBytes($filePath)
                $response.ContentLength64 = $content.Length
                
                $extension = [System.IO.Path]::GetExtension($filePath)
                switch ($extension) {
                    ".html" { $response.ContentType = "text/html; charset=utf-8" }
                    ".css"  { $response.ContentType = "text/css" }
                    ".js"   { $response.ContentType = "application/javascript" }
                    ".json" { $response.ContentType = "application/json" }
                    ".png"  { $response.ContentType = "image/png" }
                    ".jpg"  { $response.ContentType = "image/jpeg" }
                    ".jpeg" { $response.ContentType = "image/jpeg" }
                    ".svg"  { $response.ContentType = "image/svg+xml" }
                    Default { $response.ContentType = "application/octet-stream" }
                }
                
                $response.OutputStream.Write($content, 0, $content.Length)
                $response.StatusCode = 200
            } else {
                Write-Host "404 Not Found: $filePath"
                $response.StatusCode = 404
            }
        } catch {
            Write-Error "Error handling request: $_"
            $response.StatusCode = 500
        } finally {
            $response.Close()
        }
    }
} catch {
    Write-Error "Listener loop error: $_"
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    $listener.Close()
    Write-Host "Server stopped."
}
