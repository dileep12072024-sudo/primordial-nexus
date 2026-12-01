"""Serve only files included by the Nexus Pages workflow, on loopback."""
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
with TemporaryDirectory() as directory:
    dest = Path(directory)
    (dest/'scripts').mkdir()
    for name in ['index.html','scripts/app.js','scripts/media-library.js']:
        shutil.copy(root/name,dest/name)
    for name in ['assets','content','styles','scripts/vendor']:
        shutil.copytree(root/name,dest/name)
    handler = functools.partial(SimpleHTTPRequestHandler,directory=directory)
    print('Nexus preview: http://127.0.0.1:8152', flush=True)
    ThreadingHTTPServer(('127.0.0.1',8152),handler).serve_forever()
