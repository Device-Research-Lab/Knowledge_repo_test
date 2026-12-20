from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os


class Pages(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        file = super().translate_path(path)
        if not Path(file).exists() and Path(file + '.html').is_file():
            return file + '.html'
        return file


os.chdir(Path(__file__).resolve().parents[1] / 'preview')
ThreadingHTTPServer(('127.0.0.1', 3000), Pages).serve_forever()
