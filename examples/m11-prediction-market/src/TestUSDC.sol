// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title TestUSDC：测试用抵押品代币（6 位小数，任何人都能 mint）
/// @notice 只用于本地和测试网演示。真实 USDC 不能随便 mint，还可以冻结地址。
contract TestUSDC {
    string public constant name = "Test USD Coin";
    string public constant symbol = "tUSDC";
    uint8 public constant decimals = 6; // 和 USDC 一样：1 tUSDC = 1e6 个最小单位

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    /// @notice 水龙头：给任意地址铸造测试币
    function mint(address to, uint256 amount) external {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _move(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 a = allowance[from][msg.sender];
        if (a != type(uint256).max) allowance[from][msg.sender] = a - amount; // 授权不足时下溢回滚
        _move(from, to, amount);
        return true;
    }

    function _move(address from, address to, uint256 amount) internal {
        balanceOf[from] -= amount; // 余额不足时下溢回滚
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }
}
