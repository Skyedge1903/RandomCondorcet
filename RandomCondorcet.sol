// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// Three candidates, strict rankings. No funds or on-chain randomness.
contract RandomCondorcet {
    // Counts for ABC, ACB, BAC, BCA, CAB and CBA respectively.
    function weights(uint32[6] calldata n) public pure returns (uint256[3] memory) {
        uint256 total;
        for (uint256 i; i < 6; ++i) total += n[i];
        require(total % 2 == 1, "odd electorate required");
        uint256 ab = uint256(n[0]) + n[1] + n[4];
        uint256 bc = uint256(n[0]) + n[2] + n[3];
        uint256 ca = uint256(n[3]) + n[4] + n[5];
        bool x = 2 * ab > total;
        bool y = 2 * bc > total;
        bool z = 2 * ca > total;
        if (x && !z) return [uint256(1), 0, 0];
        if (y && !x) return [uint256(0), 1, 0];
        if (z && !y) return [uint256(0), 0, 1];
        // Cyclic majority. Each weight is the opposite edge's absolute margin.
        if (x) return [2 * bc - total, 2 * ca - total, 2 * ab - total];
        return [total - 2 * bc, total - 2 * ca, total - 2 * ab];
    }

    /// The caller must supply a uniform ticket in [0, sum). Demonstration only.
    function pick(uint32[6] calldata n, uint256 ticket) external pure returns (uint8) {
        uint256[3] memory w = weights(n);
        require(ticket < w[0] + w[1] + w[2], "invalid ticket");
        if (ticket < w[0]) return 0;
        return ticket < w[0] + w[1] ? 1 : 2;
    }
}
