"use client";

import { useMemo } from "react";
import { type FieldMapping, type ActionButton, type StylingOverrides } from "@mcp-platform/shared";

interface ComponentPreviewSimpleProps {
  templateType: string;
  fieldMappings: FieldMapping[];
  actionButtons: ActionButton[];
  styling: StylingOverrides;
  previewMode: "sample" | "empty" | "error";
  deviceSize: "mobile" | "desktop";
}

// Sample data for different template types
const sampleData: Record<string, Record<string, unknown>> = {
  "approval-card": {
    data: {
      id: "CONTRACT-2024-001",
      title: "Enterprise Software License Agreement",
      description: "Annual license renewal for development tools and cloud services",
      status: "pending_approval",
      priority: "high",
      value: 125000,
      counterparty: "Acme Corporation",
      department: "Engineering",
      createdAt: "2024-01-15T10:30:00Z",
      expiresAt: "2024-02-15T23:59:59Z",
    },
  },
  "list-view": {
    items: [
      { id: "1", name: "Contract A", description: "NDA with Partner", status: "active", value: 50000 },
      { id: "2", name: "Contract B", description: "Service Agreement", status: "pending", value: 75000 },
      { id: "3", name: "Contract C", description: "License Renewal", status: "expired", value: 25000 },
    ],
  },
  "detail-view": {
    data: {
      id: "CONTRACT-2024-001",
      title: "Enterprise Software License Agreement",
      summary: "This agreement covers the licensing of enterprise software tools for the engineering department.",
      details: "Complete description of the contract terms, conditions, and obligations...",
      status: "active",
      type: "License",
      value: 125000,
      createdAt: "2024-01-15T10:30:00Z",
      updatedAt: "2024-01-20T14:45:00Z",
    },
  },
  form: {
    input: {},
  },
};

export function ComponentPreviewSimple({
  templateType,
  fieldMappings,
  actionButtons,
  styling,
  previewMode,
  deviceSize,
}: ComponentPreviewSimpleProps) {
  const containerClass = deviceSize === "mobile" ? "max-w-[375px] mx-auto" : "max-w-full";
  const primaryColor = styling.primaryColor || "#3b82f6";

  const content = useMemo(() => {
    if (previewMode === "error") {
      return renderErrorState();
    }
    if (previewMode === "empty") {
      return renderEmptyState(templateType);
    }

    const data = sampleData[templateType] || {};
    return renderPreview(templateType, fieldMappings, actionButtons, data, primaryColor);
  }, [templateType, fieldMappings, actionButtons, previewMode, primaryColor]);

  return (
    <div className={`${containerClass} transition-all duration-300`}>
      <div
        className="bg-white rounded-lg shadow-lg overflow-hidden border"
        style={{ minHeight: "300px" }}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
}

function renderErrorState(): string {
  return `
    <div style="padding: 48px 24px; text-align: center;">
      <div style="width: 48px; height: 48px; margin: 0 auto 16px; background: #fee2e2; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
        <svg width="24" height="24" fill="none" stroke="#dc2626" stroke-width="2" viewBox="0 0 24 24">
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
      </div>
      <h3 style="font-size: 18px; font-weight: 600; color: #111827; margin-bottom: 8px;">Error Loading Data</h3>
      <p style="font-size: 14px; color: #6b7280;">Unable to fetch the requested information.</p>
    </div>
  `;
}

function renderEmptyState(templateType: string): string {
  const messages: Record<string, { title: string; desc: string }> = {
    "approval-card": { title: "No Pending Approvals", desc: "No items waiting for approval." },
    "list-view": { title: "No Items Found", desc: "No items match your criteria." },
    "detail-view": { title: "Item Not Found", desc: "The requested item could not be found." },
    form: { title: "Form Ready", desc: "Fill in the form fields below." },
  };
  const msg = messages[templateType] || messages["list-view"];

  return `
    <div style="padding: 48px 24px; text-align: center;">
      <div style="width: 48px; height: 48px; margin: 0 auto 16px; background: #f3f4f6; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
        <svg width="24" height="24" fill="none" stroke="#9ca3af" stroke-width="2" viewBox="0 0 24 24">
          <path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7m16 0v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5m16 0h-2.586a1 1 0 0 0-.707.293l-2.414 2.414a1 1 0 0 1-.707.293h-3.172a1 1 0 0 1-.707-.293l-2.414-2.414A1 1 0 0 0 6.586 13H4"/>
        </svg>
      </div>
      <h3 style="font-size: 18px; font-weight: 600; color: #111827; margin-bottom: 8px;">${msg.title}</h3>
      <p style="font-size: 14px; color: #6b7280;">${msg.desc}</p>
    </div>
  `;
}

function renderPreview(
  templateType: string,
  fieldMappings: FieldMapping[],
  actionButtons: ActionButton[],
  data: Record<string, unknown>,
  primaryColor: string
): string {
  switch (templateType) {
    case "approval-card":
      return renderApprovalCard(fieldMappings, actionButtons, data, primaryColor);
    case "list-view":
      return renderListView(fieldMappings, actionButtons, data, primaryColor);
    case "detail-view":
      return renderDetailView(fieldMappings, actionButtons, data, primaryColor);
    case "form":
      return renderForm(fieldMappings, actionButtons, primaryColor);
    default:
      return `<div style="padding: 24px; color: #6b7280;">Unknown template: ${templateType}</div>`;
  }
}

function renderApprovalCard(
  fieldMappings: FieldMapping[],
  actionButtons: ActionButton[],
  data: Record<string, unknown>,
  primaryColor: string
): string {
  const fields = fieldMappings
    .filter((f) => f.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((field) => {
      const value = getValueFromPath(data, field.sourcePath);
      const formatted = formatValue(value, field.displayType, field.format);
      return `
        <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
          <span style="font-size: 14px; color: #6b7280;">${field.label}</span>
          <span style="font-size: 14px; font-weight: 500; color: #111827;">${formatted}</span>
        </div>
      `;
    })
    .join("");

  const actions = actionButtons
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((action) => {
      const btnStyle = getButtonStyle(action.variant, primaryColor);
      return `<button style="${btnStyle}">${action.label}</button>`;
    })
    .join("");

  const title = getValueFromPath(data, "data.title") || "Approval Request";
  const status = getValueFromPath(data, "data.status");

  return `
    <div>
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <h3 style="font-size: 18px; font-weight: 600; color: #111827; margin: 0;">${title}</h3>
            <p style="font-size: 14px; color: #6b7280; margin: 4px 0 0 0;">${getValueFromPath(data, "data.description") || ""}</p>
          </div>
          ${status ? renderBadge(String(status)) : ""}
        </div>
      </div>
      <div style="padding: 16px;">${fields || '<p style="color: #9ca3af; text-align: center;">No fields configured</p>'}</div>
      ${actions ? `<div style="padding: 16px; background: #f9fafb; border-top: 1px solid #e5e7eb; display: flex; gap: 8px; justify-content: flex-end;">${actions}</div>` : ""}
    </div>
  `;
}

function renderListView(
  fieldMappings: FieldMapping[],
  actionButtons: ActionButton[],
  data: Record<string, unknown>,
  primaryColor: string
): string {
  const items = (data.items as Array<Record<string, unknown>>) || [];

  const itemsHtml = items
    .map((item) => {
      return `
        <div style="padding: 16px; border-bottom: 1px solid #f3f4f6; display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
          <div>
            <div style="font-size: 14px; font-weight: 500; color: #111827;">${item.name || item.title || "Item"}</div>
            <div style="font-size: 13px; color: #6b7280; margin-top: 4px;">${item.description || ""}</div>
          </div>
          <svg width="20" height="20" fill="none" stroke="#9ca3af" stroke-width="2" viewBox="0 0 24 24">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </div>
      `;
    })
    .join("");

  return `
    <div>
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center;">
        <h3 style="font-size: 18px; font-weight: 600; color: #111827; margin: 0;">Results</h3>
        <span style="font-size: 14px; color: #6b7280;">${items.length} items</span>
      </div>
      <div style="max-height: 400px; overflow-y: auto;">
        ${itemsHtml || '<div style="padding: 48px; text-align: center; color: #6b7280;">No items</div>'}
      </div>
    </div>
  `;
}

function renderDetailView(
  fieldMappings: FieldMapping[],
  actionButtons: ActionButton[],
  data: Record<string, unknown>,
  primaryColor: string
): string {
  const fields = fieldMappings
    .filter((f) => f.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((field) => {
      const value = getValueFromPath(data, field.sourcePath);
      const formatted = formatValue(value, field.displayType, field.format);
      return `
        <div style="margin-bottom: 16px;">
          <div style="font-size: 12px; font-weight: 500; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">${field.label}</div>
          <div style="font-size: 14px; color: #111827;">${formatted}</div>
        </div>
      `;
    })
    .join("");

  const actions = actionButtons
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((action) => {
      const btnStyle = getButtonStyle(action.variant, primaryColor);
      return `<button style="${btnStyle}">${action.label}</button>`;
    })
    .join("");

  const title = getValueFromPath(data, "data.title") || "Details";

  return `
    <div>
      <div style="padding: 20px; border-bottom: 1px solid #e5e7eb;">
        <h3 style="font-size: 20px; font-weight: 600; color: #111827; margin: 0;">${title}</h3>
      </div>
      <div style="padding: 20px;">${fields || '<p style="color: #9ca3af;">No fields configured</p>'}</div>
      ${actions ? `<div style="padding: 16px 20px; background: #f9fafb; border-top: 1px solid #e5e7eb; display: flex; gap: 8px; justify-content: flex-end;">${actions}</div>` : ""}
    </div>
  `;
}

function renderForm(
  fieldMappings: FieldMapping[],
  actionButtons: ActionButton[],
  primaryColor: string
): string {
  const fields = fieldMappings
    .filter((f) => f.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((field) => {
      return `
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 6px;">${field.label}${field.required ? ' <span style="color: #ef4444;">*</span>' : ""}</label>
          <input type="text" style="width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px;" placeholder="${field.label}">
        </div>
      `;
    })
    .join("");

  const actions = actionButtons
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((action) => {
      const btnStyle = getButtonStyle(action.variant, primaryColor);
      return `<button style="${btnStyle}">${action.label}</button>`;
    })
    .join("");

  return `
    <div>
      <div style="padding: 20px; border-bottom: 1px solid #e5e7eb;">
        <h3 style="font-size: 18px; font-weight: 600; color: #111827; margin: 0;">Form</h3>
      </div>
      <div style="padding: 20px;">${fields || '<p style="color: #9ca3af;">No fields configured</p>'}</div>
      ${actions ? `<div style="padding: 16px 20px; background: #f9fafb; border-top: 1px solid #e5e7eb; display: flex; gap: 8px; justify-content: flex-end;">${actions}</div>` : ""}
    </div>
  `;
}

function getValueFromPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce((acc: unknown, part: string) => {
    if (acc && typeof acc === "object") {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

function formatValue(value: unknown, displayType: string, format?: string): string {
  if (value === undefined || value === null) return "—";
  const str = String(value);

  switch (displayType) {
    case "currency":
      return new Intl.NumberFormat("en-US", { style: "currency", currency: format || "USD" }).format(Number(value));
    case "number":
      return new Intl.NumberFormat("en-US").format(Number(value));
    case "date":
      try {
        return new Date(str).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      } catch {
        return str;
      }
    case "datetime":
      try {
        return new Date(str).toLocaleString("en-US");
      } catch {
        return str;
      }
    case "status":
    case "badge":
      return renderBadge(str);
    default:
      return str;
  }
}

function renderBadge(value: string): string {
  const str = value.toLowerCase().replace(/_/g, " ");
  const colors: Record<string, string> = {
    pending: "background: #fef3c7; color: #92400e;",
    "pending approval": "background: #fef3c7; color: #92400e;",
    active: "background: #d1fae5; color: #065f46;",
    approved: "background: #d1fae5; color: #065f46;",
    rejected: "background: #fee2e2; color: #991b1b;",
    expired: "background: #fee2e2; color: #991b1b;",
  };
  const colorStyle = colors[str] || "background: #e5e7eb; color: #374151;";
  const display = value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return `<span style="display: inline-flex; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 500; ${colorStyle}">${display}</span>`;
}

function getButtonStyle(variant: string, primaryColor: string): string {
  const base = "padding: 8px 16px; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer; border: none;";

  switch (variant) {
    case "primary":
      return `${base} background: ${primaryColor}; color: white;`;
    case "secondary":
      return `${base} background: #e5e7eb; color: #374151;`;
    case "danger":
      return `${base} background: #ef4444; color: white;`;
    case "ghost":
      return `${base} background: transparent; color: #374151;`;
    case "link":
      return `${base} background: transparent; color: ${primaryColor}; text-decoration: underline;`;
    default:
      return `${base} background: #e5e7eb; color: #374151;`;
  }
}
