// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20Min {
    function transfer(address to, uint256 value) external returns (bool);
}

/// @title MockDex —— 教学用的“固定价格兑换池”：用 ETH 换 DUSD
/// @notice 价格由部署者设定（示例：1 ETH = 3000 DUSD）。真实 DEX 的价格会随池子变化，
///         这里固定价格只是为了让滑点检查（minOut）可以被演示和测试。
contract MockDex {
    IERC20Min public immutable token;
    address public immutable owner;
    uint256 public tokenPerEth; // 每 1 ETH 换多少个 token 的最小单位（6 位小数）

    event Swapped(address indexed user, address indexed to, uint256 ethIn, uint256 tokenOut);

    constructor(address token_, uint256 tokenPerEth_) {
        token = IERC20Min(token_);
        owner = msg.sender;
        tokenPerEth = tokenPerEth_;
    }

    /// @notice 管理员改价，用于演示“报价之后价格变了”的滑点场景
    function setPrice(uint256 tokenPerEth_) external {
        require(msg.sender == owner, "only owner");
        tokenPerEth = tokenPerEth_;
    }

    /// @notice 用 msg.value 的 ETH 换 token；实际得到的数量低于 minOut 就整笔回滚
    function swapExactEthForToken(uint256 minOut, address to) external payable returns (uint256 out) {
        out = (msg.value * tokenPerEth) / 1e18;
        require(out >= minOut, "slippage");
        require(token.transfer(to, out), "transfer failed");
        emit Swapped(msg.sender, to, msg.value, out);
    }
}
