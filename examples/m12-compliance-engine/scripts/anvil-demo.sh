#!/bin/sh
# 在本地 anvil 上制造 4 条 ERC-20 Transfer 事件（与 fixtures 里的 2 跳场景相同），
# 供 `compliance ingest` 用 eth_getLogs 拉取。只用于本地教学链。
#
# 做法：部署一段很短的“构造函数字节码”，它只执行一次 LOG3（Transfer 事件）然后结束，
# 不需要 Solidity 编译器。需要已安装 Foundry（anvil、cast）。
set -eu
RPC_URL="${RPC_URL:-http://127.0.0.1:8545}"
# anvil 默认的第 0 号测试账户私钥（公开的测试密钥，只能用在本地链上）
PK="${PK:-0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80}"
TOPIC=ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef
pad() { printf '%064s' "$1" | tr ' ' 0; }   # 左侧补零到 32 字节

emit() { # emit <from 后缀> <to 后缀> <整数个数>
  from=$(pad "$1"); to=$(pad "$2")
  amt=$(pad "$(cast to-hex "$(cast to-wei "$3")" | sed 's/^0x//')")
  # PUSH32 amt PUSH1 0 MSTORE PUSH32 to PUSH32 from PUSH32 topic PUSH1 32 PUSH1 0 LOG3 STOP
  code="0x7f${amt}600052 7f${to}7f${from}7f${TOPIC}60206000a300"
  code=$(echo "$code" | tr -d ' ')
  cast send --rpc-url "$RPC_URL" --private-key "$PK" --create "$code" > /dev/null
  echo "Transfer ${1} -> ${2} : $3"
}

emit f00d0001 11110001 600
emit ec000001 11110001 400
emit 11110001 b0b00001 800
emit ec000001 b0b00001 200
