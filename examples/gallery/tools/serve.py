#!/usr/bin/env python3
"""Static SPA server for the packaged gallery: unknown paths serve index.html."""

import http.server
import os
import sys
import urllib.parse

root = os.path.abspath(sys.argv[1])
port = int(sys.argv[2])


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=root, **kwargs)

    def send_head(self):
        request_path = urllib.parse.urlparse(self.path).path
        target = self.translate_path(self.path)
        if not os.path.exists(target) and "." not in os.path.basename(request_path):
            index = os.path.join(root, "index.html")
            body = open(index, "rb").read().replace(b"<head>", b'<head><base href="/">', 1)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            import io
            return io.BytesIO(body)
        return super().send_head()


http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
