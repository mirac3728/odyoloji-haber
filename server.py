import http.server
import socketserver
import urllib.request
import urllib.parse
from urllib.error import URLError

import time

PORT = 8000

# Server-side cache dictionary to keep all devices perfectly synchronized
CACHE = {}
CACHE_TIME_SECONDS = 30 * 60 # 30 minutes

class ProxyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/proxy?url='):
            # Extract the actual URL
            target_url = urllib.parse.unquote(self.path.split('/proxy?url=')[1])
            
            current_time = time.time()
            # If we have it in cache and it's fresh, return instantly
            if target_url in CACHE:
                cached_timestamp, cached_content = CACHE[target_url]
                if current_time - cached_timestamp < CACHE_TIME_SECONDS:
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/xml; charset=utf-8')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(cached_content)
                    return

            try:
                # Fetch the RSS feed or HTML directly
                req = urllib.request.Request(target_url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'})
                with urllib.request.urlopen(req, timeout=10) as response:
                    content = response.read()
                    
                    # Save to server cache
                    CACHE[target_url] = (current_time, content)
                    
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/xml; charset=utf-8')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(content)
            except Exception as e:
                self.send_response(500)
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(f"<error>{str(e)}</error>".encode())
        else:
            # Serve normal files (index.html, app.js, etc.)
            super().do_GET()

if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), ProxyHTTPRequestHandler) as httpd:
        print("="*50)
        print(f" ODYOLOJI HABER PORTALI SUNUCUSU BASLATILDI")
        print(f" Lutfen tarayicinizdan su adrese gidin: http://localhost:{PORT}")
        print("="*50)
        print(" Sunucuyu kapatmak icin CTRL+C tuslarina basabilirsiniz.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
        httpd.server_close()
