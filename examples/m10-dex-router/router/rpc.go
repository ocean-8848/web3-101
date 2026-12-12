package main

import (
	"bytes"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"time"
)

// 函数选择器 = keccak256("函数签名") 的前 4 字节。
// Go 标准库没有 Keccak-256，所以直接写死常量（可以用 `cast sig "getReserves()"` 核对）。
const (
	selGetReserves  = "0902f1ac" // getReserves()
	selToken0       = "0dfe1681" // token0()
	selToken1       = "d21220a7" // token1()
	selSymbol       = "95d89b41" // symbol()
	selGetAmountOut = "f140a35a" // getAmountOut(uint256,address)
)

// RPC 是一个最小的 JSON-RPC 客户端：只用 net/http 和 encoding/json
type RPC struct {
	URL  string
	HTTP *http.Client
	id   int
}

func NewRPC(url string) *RPC {
	return &RPC{URL: url, HTTP: &http.Client{Timeout: 10 * time.Second}}
}

type rpcReq struct {
	JSONRPC string `json:"jsonrpc"`
	ID      int    `json:"id"`
	Method  string `json:"method"`
	Params  []any  `json:"params"`
}

type rpcResp struct {
	Result json.RawMessage `json:"result"`
	Error  *struct {
		Code    int    `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

// Call 发送一次 JSON-RPC 请求，把 result 解到 out
func (c *RPC) Call(method string, out any, params ...any) error {
	c.id++
	body, _ := json.Marshal(rpcReq{JSONRPC: "2.0", ID: c.id, Method: method, Params: params})
	resp, err := c.HTTP.Post(c.URL, "application/json", bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("%s: %w", method, err)
	}
	defer resp.Body.Close()
	var r rpcResp
	if err := json.NewDecoder(resp.Body).Decode(&r); err != nil {
		return fmt.Errorf("%s: 解析响应失败: %w", method, err)
	}
	if r.Error != nil {
		return fmt.Errorf("%s: RPC 错误 %d: %s", method, r.Error.Code, r.Error.Message)
	}
	return json.Unmarshal(r.Result, out)
}

// ChainID 读链 ID（anvil 是 31337）
func (c *RPC) ChainID() (uint64, error) {
	var h string
	if err := c.Call("eth_chainId", &h); err != nil {
		return 0, err
	}
	v, ok := new(big.Int).SetString(strings.TrimPrefix(h, "0x"), 16)
	if !ok {
		return 0, fmt.Errorf("eth_chainId: 无法解析 %q", h)
	}
	return v.Uint64(), nil
}

// BlockNumber 读最新区块号，返回十六进制字符串，后面所有 eth_call 都固定在这个区块
func (c *RPC) BlockNumber() (string, error) {
	var h string
	err := c.Call("eth_blockNumber", &h)
	return h, err
}

// EthCall 在指定区块上“假装执行”一次只读调用，返回原始字节
func (c *RPC) EthCall(to, dataHex, block string) ([]byte, error) {
	var h string
	tx := map[string]string{"to": to, "data": "0x" + dataHex}
	if err := c.Call("eth_call", &h, tx, block); err != nil {
		return nil, err
	}
	return hex.DecodeString(strings.TrimPrefix(h, "0x"))
}

// ---------- ABI 手工编解码：每个参数占 32 字节（一个 word） ----------

// encUint 把整数编码成 32 字节、左侧补 0 的十六进制
func encUint(v *big.Int) string { return fmt.Sprintf("%064x", v) }

// encAddr 把 20 字节地址编码成 32 字节（左侧补 12 个 0 字节）
func encAddr(addr string) string {
	return strings.Repeat("0", 24) + strings.ToLower(strings.TrimPrefix(addr, "0x"))
}

// word 取返回值里的第 i 个 32 字节
func word(b []byte, i int) ([]byte, error) {
	if len(b) < 32*(i+1) {
		return nil, fmt.Errorf("返回数据只有 %d 字节，读不到第 %d 个 word", len(b), i)
	}
	return b[32*i : 32*(i+1)], nil
}

func decUint(b []byte, i int) (*big.Int, error) {
	w, err := word(b, i)
	if err != nil {
		return nil, err
	}
	return new(big.Int).SetBytes(w), nil
}

func decAddr(b []byte) (string, error) {
	w, err := word(b, 0)
	if err != nil {
		return "", err
	}
	return "0x" + hex.EncodeToString(w[12:]), nil
}

// decString 解码动态类型 string：word0 = 偏移量，偏移处 = 长度，后面是内容
func decString(b []byte) (string, error) {
	off, err := decUint(b, 0)
	if err != nil {
		return "", err
	}
	o := int(off.Int64())
	if len(b) < o+32 {
		return "", fmt.Errorf("string 偏移越界")
	}
	n := int(new(big.Int).SetBytes(b[o : o+32]).Int64())
	if len(b) < o+32+n {
		return "", fmt.Errorf("string 长度越界")
	}
	return string(b[o+32 : o+32+n]), nil
}

// ---------- 对 MiniPair 的几个只读调用 ----------

// PairState 是某个区块上一个池子的完整快照
type PairState struct {
	Addr     string
	Token0   string
	Token1   string
	Reserve0 *big.Int
	Reserve1 *big.Int
}

// ReadPair 在同一个区块上读一个池子的 token0、token1 和储备
func ReadPair(c *RPC, addr, block string) (*PairState, error) {
	s := &PairState{Addr: addr}
	b, err := c.EthCall(addr, selToken0, block)
	if err != nil {
		return nil, err
	}
	if s.Token0, err = decAddr(b); err != nil {
		return nil, err
	}
	if b, err = c.EthCall(addr, selToken1, block); err != nil {
		return nil, err
	}
	if s.Token1, err = decAddr(b); err != nil {
		return nil, err
	}
	if b, err = c.EthCall(addr, selGetReserves, block); err != nil {
		return nil, err
	}
	if s.Reserve0, err = decUint(b, 0); err != nil {
		return nil, err
	}
	if s.Reserve1, err = decUint(b, 1); err != nil {
		return nil, err
	}
	return s, nil
}

// Symbol 读 ERC-20 的 symbol()
func Symbol(c *RPC, token, block string) (string, error) {
	b, err := c.EthCall(token, selSymbol, block)
	if err != nil {
		return "", err
	}
	return decString(b)
}

// ChainAmountOut 让链上合约自己算 getAmountOut，用来核对本地计算
func ChainAmountOut(c *RPC, pair, tokenIn string, amountIn *big.Int, block string) (*big.Int, error) {
	b, err := c.EthCall(pair, selGetAmountOut+encUint(amountIn)+encAddr(tokenIn), block)
	if err != nil {
		return nil, err
	}
	return decUint(b, 0)
}
