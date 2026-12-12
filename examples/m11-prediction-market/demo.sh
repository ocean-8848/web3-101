#!/bin/sh
# 一键演示（本地 anvil）：部署 → 交易 → 快进到截止 → 提议 → 快进过挑战期 → finalize + 赎回
# 用法：先在另一个终端运行 anvil，然后 ./demo.sh [结果: 0 YES | 1 NO | 2 INVALID]
set -e
cd "$(dirname "$0")"
RPC_URL=${RPC_URL:-http://127.0.0.1:8545}
OUTCOME=${1:-0}
DEADLINE_SECS=${DEADLINE_SECS:-3600}
DISPUTE_WINDOW=${DISPUTE_WINDOW:-3600}
export DEADLINE_SECS DISPUTE_WINDOW

CHAIN_ID=$(cast chain-id --rpc-url "$RPC_URL")
if [ "$CHAIN_ID" != "31337" ]; then
  echo "demo.sh 只用于本地 anvil（chain id 31337），当前是 $CHAIN_ID。测试网请按 README 分阶段运行。" >&2
  exit 1
fi

echo "== 阶段 1：部署与交易 =="
OUT=$(forge script script/Demo.s.sol --rpc-url "$RPC_URL" --broadcast 2>&1) || { echo "$OUT"; exit 1; }
echo "$OUT" | sed -n '/== Logs ==/,/^$/p'
MARKET=$(echo "$OUT" | grep -o 'MARKET=0x[0-9a-fA-F]*' | head -1 | cut -d= -f2)

echo "== 快进 $DEADLINE_SECS 秒：到达交易截止时间 =="
cast rpc evm_increaseTime "$DEADLINE_SECS" --rpc-url "$RPC_URL" >/dev/null
cast rpc evm_mine --rpc-url "$RPC_URL" >/dev/null

echo "== 阶段 2：提议结果 $OUTCOME =="
OUT=$(forge script script/Demo.s.sol --sig "resolve(address,uint8)" "$MARKET" "$OUTCOME" --rpc-url "$RPC_URL" --broadcast 2>&1) || { echo "$OUT"; exit 1; }
echo "$OUT" | sed -n '/== Logs ==/,/^$/p'

echo "== 快进 $DISPUTE_WINDOW 秒：挑战期结束 =="
cast rpc evm_increaseTime "$DISPUTE_WINDOW" --rpc-url "$RPC_URL" >/dev/null
cast rpc evm_mine --rpc-url "$RPC_URL" >/dev/null

echo "== 阶段 3：finalize 与赎回 =="
OUT=$(forge script script/Demo.s.sol --sig "settle(address)" "$MARKET" --rpc-url "$RPC_URL" --broadcast 2>&1) || { echo "$OUT"; exit 1; }
echo "$OUT" | sed -n '/== Logs ==/,/^$/p'
echo "链上读一次：status=$(cast call "$MARKET" 'status()(uint8)' --rpc-url "$RPC_URL")（3 = Finalized）"
