// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice 本 Demo 只用到的 ERC-20 最小接口
interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}
