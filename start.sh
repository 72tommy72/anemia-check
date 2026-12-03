#!/bin/bash
# Starts the three parts of Anemia Check inside one container:
#   1. fix4 ML model   -> http://127.0.0.1:5000 (never exposed outside)
#   2. Express backend -> http://127.0.0.1:3000
#   3. Frontend server -> 0.0.0.0:$PORT (serves dist/ and proxies /api to the backend)
set -e
APP="$HOME/app"

"$HOME/ml-venv/bin/python" "$APP/ml/server.py" &
ML_PID=$!

node "$APP/backend/src/server.js" &
BE_PID=$!

node "$APP/frontend/server.js" &
FE_PID=$!

# If any process dies, stop the rest so the platform restarts the container.
trap 'kill -TERM $ML_PID $BE_PID $FE_PID 2>/dev/null' TERM INT
wait -n $ML_PID $BE_PID $FE_PID
kill -TERM $ML_PID $BE_PID $FE_PID 2>/dev/null
exit 1
