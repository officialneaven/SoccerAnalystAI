#!/bin/bash
# Fix round 7 verification chain (recreated after VM restart killed the first run).
# Sequential: B-21 re-run -> A/B g=0 -> trace probe -> full suite.
# Each step logs to its own file; the chain STOPS on a failed step.
cd ~/workspace/SoccerAnalystAI/cycles/cycle-line-hold-2026-11-13
echo "=== B-21 re-run (fixed sign) start: $(date -u +%FT%TZ) ===" > b21-fixed-sign.log
node measure-line-hold-ab.ts ~/workspace/SoccerAnalystAI b21-fixed-sign.json 0 b21 >> b21-fixed-sign.log 2>&1
[ $? -eq 0 ] || { echo "CHAIN FAILED at B-21: $(date -u +%FT%TZ)" >> b21-fixed-sign.log; exit 1; }
echo "=== A/B g=0 fixed-sign start: $(date -u +%FT%TZ) ===" > ab-fixed-sign.log
node measure-line-hold-ab.ts ~/workspace/SoccerAnalystAI ab-linehold-fixed-sign.json 0 ab >> ab-fixed-sign.log 2>&1
[ $? -eq 0 ] || { echo "CHAIN FAILED at A/B: $(date -u +%FT%TZ)" >> ab-fixed-sign.log; exit 1; }
echo "=== trace-size probe start: $(date -u +%FT%TZ) ===" > probe-trace-size-fix7.log
node probe-trace-size.ts ~/workspace/SoccerAnalystAI >> probe-trace-size-fix7.log 2>&1
[ $? -eq 0 ] || { echo "CHAIN FAILED at trace probe: $(date -u +%FT%TZ)" >> probe-trace-size-fix7.log; exit 1; }
echo "=== full suite start: $(date -u +%FT%TZ) ===" > lh-suite-fix7.log
cd ~/workspace/SoccerAnalystAI/engine && node --test test/*.test.ts >> ~/workspace/SoccerAnalystAI/cycles/cycle-line-hold-2026-11-13/lh-suite-fix7.log 2>&1
[ $? -eq 0 ] || { echo "CHAIN DONE WITH FAILURES (suite exit $?): $(date -u +%FT%TZ)" >> ~/workspace/SoccerAnalystAI/cycles/cycle-line-hold-2026-11-13/lh-suite-fix7.log; exit 0; }
echo "=== CHAIN DONE (all steps ok): $(date -u +%FT%TZ) ===" >> ~/workspace/SoccerAnalystAI/cycles/cycle-line-hold-2026-11-13/lh-suite-fix7.log
