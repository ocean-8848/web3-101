GO_DIRS := m09-mini-cex m10-dex-router/router m12-compliance-engine
TS_DIRS := m08-custody-wallet m13-policy-agent
SOL_DIRS := m10-dex-router/contracts m11-prediction-market m14-credential-badge
.PHONY: setup demo test check go ts solidity offline
setup:
	set -e; for d in $(TS_DIRS); do (cd $$d && npm ci); done
	set -e; for d in $(SOL_DIRS); do (cd $$d && { test -d lib/forge-std || forge install foundry-rs/forge-std@v1.9.7 --no-git; }); done
demo:
	node workbench/demo.mjs
offline:
	node --test workbench/test.mjs
	python3 -B workbench/test_settlement.py
go:
	set -e; for d in $(GO_DIRS); do (cd $$d && go test ./...); done
ts:
	set -e; for d in $(TS_DIRS); do (cd $$d && npm run typecheck && npm test); done
solidity:
	set -e; for d in $(SOL_DIRS); do (cd $$d && forge test); done
test: offline go ts solidity
check: test demo
