#!/usr/bin/env python3
"""Serve only the game's runtime assets at its canonical private-preview path."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/shopkeeper-wilderness-rpg/'


def runtime_file(url):
    path = unquote(urlsplit(url).path)
    if not path.startswith(PREFIX):
        return None
    relative = path[len(PREFIX):] or 'index.html'
    candidate = (ROOT / relative).resolve()
    if not candidate.is_relative_to(ROOT) or not candidate.is_file():
        return None
    if relative in ('index.html', 'styles.css'):
        return candidate
    if candidate.parent == ROOT / 'src' and candidate.suffix == '.js':
        return candidate
    if candidate.is_relative_to(ROOT / 'assets') and candidate.suffix in ('.svg', '.png', '.jpg', '.webp', '.woff2'):
        return candidate
    return None


class Handler(BaseHTTPRequestHandler):
    def do_HEAD(self):
        self.serve(False)

    def do_GET(self):
        self.serve(True)

    def serve(self, body):
        if urlsplit(self.path).path in ('/', PREFIX[:-1]):
            self.send_response(302)
            self.send_header('Location', PREFIX)
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        file = runtime_file(self.path)
        if file is None:
            self.send_error(404, 'Not found')
            return
        data = file.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'")
        self.end_headers()
        if body:
            self.wfile.write(data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=3000)
    parser.add_argument('--host', default='0.0.0.0')
    args = parser.parse_args()
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f'Briar & Barter ready on port {args.port}{PREFIX}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
