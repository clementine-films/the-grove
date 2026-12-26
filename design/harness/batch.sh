# batch.sh LABEL "tests" [env...] : runs each, only what isn't ok
l=$1; T=$2; shift 2; for t in $T; do bash runs.sh $t "$l" "$@"; done > log/batch$l-$$.txt 2>&1
