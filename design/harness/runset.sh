#!/bin/bash
# runset.sh W H X tests... (two at a time)
W0=$1;H0=$2;X=$3;shift 3;mkdir -p log
one(){ t=$1; L=log/$t-$W0$X.txt; if grep -q "chromium.launch" $t.mjs && ! grep -q "^export" $t.mjs; then W=$W0 HH=$H0 timeout 560 node $t.mjs out-$t-$W0 > $L 2>&1 </dev/null; else env ${X:+BLANK=1} W=$W0 HH=$H0 STEPS=./$t.mjs timeout 560 node jb.mjs out-$W0$X > $L 2>&1 </dev/null; fi
 echo "$t $W0 $X: $(grep -E 'passed|TOTAL|checks' $L | tail -1 | cut -c1-120)"; grep -E '^FAIL|STEP ERROR|PAGE ERR|Error:' $L | head -8 | cut -c1-260; }
export -f one;export W0 H0 X; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'one {}'
