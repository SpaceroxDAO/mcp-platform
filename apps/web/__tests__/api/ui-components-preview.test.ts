/**
 * API Tests for /api/ui-components/preview endpoint
 *
 * Tests UI component preview generation
 */

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

describe("POST /api/ui-components/preview", () => {
  const endpoint = `${BASE_URL}/api/ui-components/preview`;

  const sampleConfig = {
    fields: [
      { id: "title", label: "Title", path: "data.title", format: "text" },
      { id: "value", label: "Value", path: "data.value", format: "currency" },
      { id: "status", label: "Status", path: "data.status", format: "badge" },
    ],
    actions: [
      { id: "approve", label: "Approve", style: "primary", toolId: "approve" },
      { id: "reject", label: "Reject", style: "destructive", toolId: "reject" },
    ],
    styles: {
      primaryColor: "#3b82f6",
    },
  };

  const sampleData = {
    data: {
      title: "Test Contract",
      value: 50000,
      status: "pending_approval",
      description: "A test contract for preview",
    },
  };

  describe("approval-card template", () => {
    it("generates valid HTML for approval card", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "approval-card",
          config: sampleConfig,
          data: sampleData,
          mode: "sample",
        }),
      });

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toContain("text/html");

      const html = await response.text();
      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain("Test Contract");
      expect(html).toContain("$50,000");
      expect(html).toContain("Approve");
      expect(html).toContain("Reject");
    });

    it("applies custom primary color", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "approval-card",
          config: {
            ...sampleConfig,
            styles: { primaryColor: "#ff0000" },
          },
          data: sampleData,
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("#ff0000");
    });
  });

  describe("list-view template", () => {
    it("generates valid HTML for list view", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "list-view",
          config: sampleConfig,
          data: {
            items: [
              { name: "Item 1", value: 100 },
              { name: "Item 2", value: 200 },
              { name: "Item 3", value: 300 },
            ],
          },
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("Item 1");
      expect(html).toContain("Item 2");
      expect(html).toContain("3 items");
    });

    it("handles empty items array", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "list-view",
          config: sampleConfig,
          data: { items: [] },
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("0 items");
    });
  });

  describe("detail-view template", () => {
    it("generates valid HTML for detail view", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "detail-view",
          config: sampleConfig,
          data: sampleData,
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("Test Contract");
      expect(html).toContain("Title");
      expect(html).toContain("Value");
    });
  });

  describe("form template", () => {
    it("generates valid HTML for form", async () => {
      const formConfig = {
        fields: [
          { id: "name", label: "Name", path: "name", format: "text-input" },
          { id: "amount", label: "Amount", path: "amount", format: "number-input" },
          { id: "type", label: "Type", path: "type", format: "select-input" },
        ],
        actions: [
          { id: "submit", label: "Submit", style: "primary", toolId: "submit" },
          { id: "cancel", label: "Cancel", style: "secondary", toolId: "cancel" },
        ],
        styles: { primaryColor: "#3b82f6" },
      };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "form",
          config: formConfig,
          data: {},
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("<input");
      expect(html).toContain("<select");
      expect(html).toContain("Submit");
    });
  });

  describe("Error and empty states", () => {
    it("generates error state HTML", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "approval-card",
          config: sampleConfig,
          data: {},
          mode: "error",
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("Error Loading Data");
    });

    it("generates empty state HTML", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "list-view",
          config: sampleConfig,
          data: {},
          mode: "empty",
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("No Items Found");
    });
  });

  describe("Unknown template type", () => {
    it("handles unknown template gracefully", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "unknown-template",
          config: sampleConfig,
          data: sampleData,
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("Unknown template");
    });
  });

  describe("Value formatting", () => {
    it("formats currency values correctly", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "detail-view",
          config: {
            fields: [{ id: "value", label: "Value", path: "data.value", format: "currency" }],
            actions: [],
            styles: { primaryColor: "#3b82f6" },
          },
          data: { data: { value: 1234567.89 } },
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("$1,234,567.89");
    });

    it("formats date values correctly", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "detail-view",
          config: {
            fields: [{ id: "date", label: "Date", path: "data.date", format: "date" }],
            actions: [],
            styles: { primaryColor: "#3b82f6" },
          },
          data: { data: { date: "2024-01-15T00:00:00.000Z" } },
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toMatch(/Jan\s+15,\s+2024/);
    });

    it("handles null/undefined values gracefully", async () => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateType: "detail-view",
          config: {
            fields: [{ id: "missing", label: "Missing", path: "data.nonexistent", format: "text" }],
            actions: [],
            styles: { primaryColor: "#3b82f6" },
          },
          data: { data: {} },
        }),
      });

      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain("—"); // Em dash for missing values
    });
  });
});
