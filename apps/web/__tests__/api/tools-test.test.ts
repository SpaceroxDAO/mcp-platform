/**
 * API Tests for /api/tools/test endpoint
 *
 * Tests tool execution against demo data
 */

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

describe("POST /api/tools/test", () => {
  const endpoint = `${BASE_URL}/api/tools/test`;

  describe("get_pending_contracts", () => {
    it("returns pending contracts with valid request", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_pending_contracts",
          inputs: {},
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.count).toBeGreaterThan(0);
      expect(Array.isArray(data.contracts)).toBe(true);
      expect(data.contracts[0]).toHaveProperty("id");
      expect(data.contracts[0]).toHaveProperty("title");
      expect(data.contracts[0]).toHaveProperty("status");
    });

    it("filters by priority", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_pending_contracts",
          inputs: { priority: "high" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      data.contracts.forEach((contract: { priority: string }) => {
        expect(contract.priority).toBe("high");
      });
    });

    it("respects limit parameter", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_pending_contracts",
          inputs: { limit: 2 },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.contracts.length).toBeLessThanOrEqual(2);
    });

    it("returns empty array when no matches", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_pending_contracts",
          inputs: { department: "nonexistent_department_xyz" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.count).toBe(0);
      expect(data.contracts).toEqual([]);
    });
  });

  describe("get_contract_details", () => {
    it("returns contract details for valid ID", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_contract_details",
          inputs: { contractId: "contract-001" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.found).toBe(true);
      expect(data.contract).toBeDefined();
      expect(data.contract.id).toBe("contract-001");
    });

    it("returns 400 when contractId is missing", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_contract_details",
          inputs: {},
        }),
      });

      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data.success).toBe(false);
      expect(data.error).toContain("contractId");
    });

    it("returns found=false for invalid contract ID", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "get_contract_details",
          inputs: { contractId: "invalid-contract-id" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.found).toBe(false);
    });
  });

  describe("approve_contract", () => {
    it("approves a pending contract successfully", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "approve_contract",
          inputs: {
            contractId: "contract-001",
            approvalNotes: "Approved for testing",
          },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.contractId).toBe("contract-001");
      expect(data.approval).toBeDefined();
      expect(data.approval.approvedBy).toBeDefined();
      expect(data.approval.approvedAt).toBeDefined();
    });

    it("returns 400 when contractId is missing", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "approve_contract",
          inputs: {},
        }),
      });

      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data.success).toBe(false);
    });

    it("fails for non-existent contract", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "approve_contract",
          inputs: { contractId: "invalid-id" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(false);
      expect(data.error).toContain("not found");
    });
  });

  describe("search_contracts", () => {
    it("searches contracts by query", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "search_contracts",
          inputs: { query: "software" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(Array.isArray(data.contracts)).toBe(true);
    });

    it("filters by contract type", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "search_contracts",
          inputs: { type: "service" },
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data.success).toBe(true);
      expect(data.filters.type).toBe("service");
    });
  });

  describe("Unknown tool", () => {
    it("returns 400 for unknown tool ID", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolId: "unknown_tool",
          inputs: {},
        }),
      });

      expect(response.status).toBe(400);
      const data = await response.json();

      expect(data.success).toBe(false);
      expect(data.error).toContain("Unknown tool");
      expect(data.availableTools).toBeDefined();
    });
  });

  describe("Error handling", () => {
    it("returns 500 for invalid JSON body", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "invalid json",
      });

      expect(response.status).toBe(500);
    });
  });
});
