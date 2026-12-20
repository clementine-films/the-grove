cd /home/claude/harness; pkill -f firebase-tools; pkill -f "http.server 80"; sleep 1
pkill -f cloud-firestore-emulator; pkill -f cloud_firestore; sleep 2
setsid nohup npx firebase emulators:start --only auth,firestore --project clementine-films > emu.log 2>&1 < /dev/null &
i=0; for r in the-grove script-desk shot-plot; do (cd /home/claude/$r; setsid nohup python3 -m http.server 800$i --bind 127.0.0.1 >/dev/null 2>&1 < /dev/null &); i=$((i+1)); done
for n in $(seq 60); do curl -s -m 2 http://127.0.0.1:8080/ >/dev/null && echo up && break; sleep 1; done
for n in $(seq 60); do curl -s -m 2 http://127.0.0.1:9099/ | grep -q ready && curl -s -m 2 http://127.0.0.1:8000/ >/dev/null && echo auth up && break; sleep 1; done
