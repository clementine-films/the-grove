# usage: runall.sh out.log suites…   (env passes through)
L=$1;shift;: > $L;for t in "$@";do s=$(CLOCK=${CLOCK:-12} STEPS=./$t.mjs timeout 280 node jb.mjs out-$t 2>&1);echo "== $t: $(echo "$s"|grep -E '[0-9]+ passed'|tail -1)" >>$L;echo "$s"|grep -E "^FAIL|STEP ERROR|PAGE ERRORS|^TypeError|^ReferenceError"|grep -v "PAGE ERRORS: none"|cut -c1-420|head -14 >>$L;done;echo DONE >>$L
