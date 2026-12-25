# runs.sh NAME [env...] : one step file, only what isn't ok
t=$1; o=$2; shift 2; env CLOCK=${CLOCK:-12} STEPS=./$t.mjs "$@" timeout 590 node jb.mjs out-$t$o > log/$t$o.txt 2>&1; echo "== $t$o"; grep -vE "^ok|agent-proxy|connect_rej|^Allowed dom|^If a host|^Use the Read" log/$t$o.txt | cut -c1-700 | head -30
