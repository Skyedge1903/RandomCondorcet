// Execute the compiled EVM bytecode in memory. No chain, wallet, or RPC.
const fs = require("node:fs"),
  solc = require("solc"),
  assert = require("node:assert/strict");
const { createVM } = require("@ethereumjs/vm");
async function run() {
  const source = fs.readFileSync(__dirname + "/RandomCondorcet.sol", "utf8");
  const input = {
    language: "Solidity",
    sources: { "RandomCondorcet.sol": { content: source } },
    settings: {
      evmVersion: "shanghai",
      outputSelection: {
        "*": { "*": ["evm.deployedBytecode.object", "evm.methodIdentifiers"] },
      },
    },
  };
  const compiled = JSON.parse(solc.compile(JSON.stringify(input)));
  assert(compiled.contracts, JSON.stringify(compiled.errors));
  const { deployedBytecode, methodIdentifiers } =
    compiled.contracts["RandomCondorcet.sol"].RandomCondorcet.evm;
  const vm = await createVM(),
    code = Buffer.from(deployedBytecode.object, "hex");
  async function call(signature, args) {
    const data = Buffer.from(
      methodIdentifiers[signature] +
        args.map((x) => x.toString(16).padStart(64, "0")).join(""),
      "hex",
    );
    const r = await vm.evm.runCode({ code, data, gasLimit: 1000000n });
    if (r.exceptionError) return null;
    return Buffer.from(r.returnValue)
      .toString("hex")
      .match(/.{64}/g)
      .map((x) => Number(BigInt("0x" + x)));
  }
  const weights = (v) => call("weights(uint32[6])", v);
  const cycle = [4, 0, 0, 3, 2, 0];
  assert.deepEqual(await weights(cycle), [5, 1, 3]);
  assert.deepEqual(await weights([0, 3, 2, 0, 0, 4]), [5, 1, 3]);
  assert.equal(await weights([1, 0, 0, 0, 0, 1]), null);
  for (let i = 0; i < 6; i++) {
    const votes = Array.from({ length: 6 }, (_, j) => Number(j === i));
    assert.deepEqual(
      await weights(votes),
      [0, 1, 2].map((j) => Number(j === Math.floor(i / 2))),
    );
  }
  for (let i = 0; i <= 9; i++)
    assert.deepEqual(
      await call("pick(uint32[6],uint256)", [...cycle, i]),
      i === 9 ? null : [i < 5 ? 0 : i === 5 ? 1 : 2],
    );
  console.log("EVM cases OK");
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
