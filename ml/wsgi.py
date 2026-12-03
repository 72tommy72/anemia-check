"""WSGI entry point for the fix4 anemia model (e.g. PythonAnywhere free tier).

No web framework needed on purpose: the free tier's 512MB disk goes to
scikit-learn instead. Point the host's WSGI configuration at `application`.

  GET  /health  -> {"ok": true}
  POST /predict  body: JSON {"image": "<base64 jpeg/png>"}
    -> {"found": bool, "probability": float|null, "threshold": float}

Set the MODEL_API_KEY environment variable to require an X-Model-Key header;
leave it empty only while testing locally.
"""
import base64, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from server import predict  # noqa: E402  (loads the models once, at worker startup)

API_KEY = os.environ.get('MODEL_API_KEY', '')


def application(environ, start_response):
    def send(status, obj):
        body = json.dumps(obj).encode()
        start_response(status, [('Content-Type', 'application/json'), ('Content-Length', str(len(body)))])
        return [body]

    if API_KEY and environ.get('HTTP_X_MODEL_KEY', '') != API_KEY:
        return send('401 Unauthorized', {'error': 'unauthorized'})

    method = environ.get('REQUEST_METHOD')
    path = environ.get('PATH_INFO', '')
    if method == 'GET' and path == '/health':
        return send('200 OK', {'ok': True})
    if method == 'POST' and path == '/predict':
        try:
            length = int(environ.get('CONTENT_LENGTH') or 0)
            if length <= 0 or length > 15_000_000:
                return send('413 Content Too Large', {'error': 'bad size'})
            raw = base64.b64decode(json.loads(environ['wsgi.input'].read(length))['image'])
            return send('200 OK', predict(raw))
        except Exception as e:  # bad image / bad JSON
            return send('400 Bad Request', {'error': f'could not analyse image: {type(e).__name__}'})
    return send('404 Not Found', {'error': 'not found'})
