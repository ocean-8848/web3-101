// 用本机 solc（0.8.24+）编译 contracts/*.sol，生成 src/contracts.ts（ABI + 字节码）。
// 生成的文件已提交到仓库；只有改了合约才需要运行：npm run build:contracts
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = JSON.parse(
  execFileSync("solc", ["--optimize", "--combined-json", "abi,bin", "contracts/DemoToken.sol", "contracts/MockDex.sol"], {
    cwd: root,
    encoding: "utf8",
  }),
);

const pick = (name) => {
  const key = Object.keys(out.contracts).find((k) => k.endsWith(":" + name));
  if (!key) throw new Error("没有找到合约 " + name);
  const c = out.contracts[key];
  const abi = typeof c.abi === "string" ? JSON.parse(c.abi) : c.abi;
  return { abi, bin: "0x" + c.bin };
};

const token = pick("DemoToken");
const dex = pick("MockDex");
const ts = `// 由 scripts/build-contracts.mjs 自动生成，不要手改。
export const demoTokenAbi = ${JSON.stringify(token.abi)} as const;
export const demoTokenBytecode = "${token.bin}" as const;
export const mockDexAbi = ${JSON.stringify(dex.abi)} as const;
export const mockDexBytecode = "${dex.bin}" as const;
`;
writeFileSync(path.join(root, "src/contracts.ts"), ts);
console.log("已生成 src/contracts.ts");
