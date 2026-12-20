#!/bin/bash
# usage: reg.sh W H BLANK tests...
W0=$1;H0=$2;X=$3;shift 3;mkdir -p log
for t in "$@"; do L=log/$t-$W0$X.txt
 case $t in live|dpr|sdren-e2e|hd-e2e|parts-e2e|needs-e2e) W=$W0 HH=$H0 timeout 700 node $t.mjs > $L 2>&1 </dev/null;;
 *) ${X:+env BLANK=1} env W=$W0 HH=$H0 STEPS=./$t.mjs timeout 700 node jb.mjs out-$W0$X > $L 2>&1 </dev/null;; esac
 echo "$t $W0 $X: $(grep -E 'passed|TOTAL|checks' $L | tail -1 | cut -c1-120)"; grep -E '^FAIL|STEP ERROR|PAGE ERR' $L | head -6; done
