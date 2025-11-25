import { NextRequest, NextResponse } from "next/server";

/**
 * API route for generating UI component previews
 *
 * Takes component configuration + sample data and returns rendered HTML
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { templateType, config, data, mode = "sample" } = body;

    // Generate the preview HTML based on template type and configuration
    const html = generatePreview(templateType, config, data, mode);

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
      },
    });
  } catch (error) {
    console.error("Preview generation error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to generate preview",
      },
      { status: 500 }
    );
  }
}

interface FieldMapping {
  id: string;
  label: string;
  path: string;
  format: string;
}

interface ActionConfig {
  id: string;
  label: string;
  style: string;
  toolId: string;
}

interface StyleConfig {
  primaryColor: string;
  customCss?: string;
}

interface TemplateConfig {
  fields: FieldMapping[];
  actions: ActionConfig[];
  styles: StyleConfig;
}

function generatePreview(
  templateType: string,
  config: TemplateConfig,
  data: Record<string, unknown>,
  mode: "sample" | "empty" | "error"
): string {
  const primaryColor = config.styles?.primaryColor || "#3b82f6";
  const customCss = config.styles?.customCss || "";

  // Base styles for all templates
  const baseStyles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.5;
      color: #1f2937;
      --primary-color: ${primaryColor};
    }
    .widget-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .widget-btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      transition: all 0.15s ease;
    }
    .widget-btn--primary {
      background: var(--primary-color);
      color: white;
    }
    .widget-btn--secondary {
      background: #e5e7eb;
      color: #374151;
    }
    .widget-btn--destructive {
      background: #ef4444;
      color: white;
    }
    .widget-btn--outline {
      background: transparent;
      border: 1px solid #d1d5db;
      color: #374151;
    }
    ${customCss}
  `;

  if (mode === "error") {
    return wrapHtml(renderErrorState(), baseStyles);
  }

  if (mode === "empty") {
    return wrapHtml(renderEmptyState(templateType), baseStyles);
  }

  let content = "";
  switch (templateType) {
    case "approval-card":
      content = renderApprovalCard(config, data);
      break;
    case "list-view":
      content = renderListView(config, data);
      break;
    case "detail-view":
      content = renderDetailView(config, data);
      break;
    case "form":
      content = renderForm(config, data);
      break;
    default:
      content = `<div class="p-4 text-gray-500">Unknown template: ${templateType}</div>`;
  }

  return wrapHtml(content, baseStyles);
}

function wrapHtml(content: string, styles: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${styles}</style>
</head>
<body>${content}</body>
</html>`;
}

function renderErrorState(): string {
  return `
    <div class="widget-card" style="padding: 48px 24px; text-align: center;">
      <div style="width: 48px; height: 48px; margin: 0 auto 16px; background: #fee2e2; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
        <svg width="24" height="24" fill="none" stroke="#dc2626" stroke-width="2" viewBox="0 0 24 24">
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
      </div>
      <h3 style="font-size: 18px; font-weight: 600; color: #111827; margin-bottom: 8px;">Error Loading Data</h3>
      <p style="font-size: 14px; color: #6b7280;">Unable to fetch the requested information. Please try again.</p>
    </div>
  `;
}

function renderEmptyState(templateType: string): string {
  const messages: Record<string, { title: string; desc: string }> = {
    "approval-card": { title: "No Pending Approvals", desc: "No items waiting for approval." },
    "list-view": { title: "No Items Found", desc: "No items match your criteria." },
    "detail-view": { title: "Item Not Found", desc: "The requested item could not be found." },
    form: { title: "Form Loading", desc: "Form fields will appear shortly." },
  };
  const msg = messages[templateType] || messages["list-view"];

  return `
    <div class="widget-card" style="padding: 48px 24px; text-align: center;">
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

function renderApprovalCard(config: TemplateConfig, data: Record<string, unknown>): string {
  const fields = config.fields
    .map((f) => {
      const value = getValueFromPath(data, f.path);
      return `
        <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
          <span style="font-size: 14px; color: #6b7280;">${f.label}</span>
          <span style="font-size: 14px; font-weight: 500; color: #111827;">${formatValue(value, f.format)}</span>
        </div>
      `;
    })
    .join("");

  const actions = config.actions
    .map((a) => `<button class="widget-btn widget-btn--${a.style}">${a.label}</button>`)
    .join("");

  const title = getValueFromPath(data, "data.title") || "Approval Request";
  const status = getValueFromPath(data, "data.status") || "pending";

  return `
    <div class="widget-card">
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <h3 style="font-size: 18px; font-weight: 600; color: #111827;">${title}</h3>
            <p style="font-size: 14px; color: #6b7280; margin-top: 4px;">${getValueFromPath(data, "data.description") || ""}</p>
          </div>
          ${renderStatusBadge(status)}
        </div>
      </div>
      <div style="padding: 16px;">${fields}</div>
      ${actions.length > 0 ? `<div style="padding: 16px; background: #f9fafb; border-top: 1px solid #e5e7eb; display: flex; gap: 8px; justify-content: flex-end;">${actions}</div>` : ""}
    </div>
  `;
}

function renderListView(config: TemplateConfig, data: Record<string, unknown>): string {
  const items = (data.items as Array<Record<string, unknown>>) || [];

  const itemsHtml = items
    .map((item) => {
      const meta = config.fields
        .map((f) => {
          const path = f.path.replace("item.", "");
          const value = item[path];
          return formatValue(value, f.format);
        })
        .filter(Boolean)
        .join(" · ");

      return `
        <div style="padding: 16px; border-bottom: 1px solid #f3f4f6; cursor: pointer; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 14px; font-weight: 500; color: #111827;">${item.name || item.title || "Item"}</div>
            <div style="font-size: 13px; color: #6b7280; margin-top: 4px;">${meta}</div>
          </div>
          <svg width="20" height="20" fill="none" stroke="#9ca3af" stroke-width="2" viewBox="0 0 24 24">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </div>
      `;
    })
    .join("");

  return `
    <div class="widget-card">
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center;">
        <h3 style="font-size: 18px; font-weight: 600; color: #111827;">Results</h3>
        <span style="font-size: 14px; color: #6b7280;">${items.length} items</span>
      </div>
      <div style="max-height: 400px; overflow-y: auto;">
        ${itemsHtml || '<div style="padding: 48px; text-align: center; color: #6b7280;">No items</div>'}
      </div>
    </div>
  `;
}

function renderDetailView(config: TemplateConfig, data: Record<string, unknown>): string {
  const fields = config.fields
    .map((f) => {
      const value = getValueFromPath(data, f.path);
      return `
        <div style="margin-bottom: 16px;">
          <div style="font-size: 12px; font-weight: 500; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">${f.label}</div>
          <div style="font-size: 14px; color: #111827;">${formatValue(value, f.format)}</div>
        </div>
      `;
    })
    .join("");

  const actions = config.actions
    .map((a) => `<button class="widget-btn widget-btn--${a.style}">${a.label}</button>`)
    .join("");

  const title = getValueFromPath(data, "data.title") || "Details";

  return `
    <div class="widget-card">
      <div style="padding: 20px; border-bottom: 1px solid #e5e7eb;">
        <h3 style="font-size: 20px; font-weight: 600; color: #111827;">${title}</h3>
      </div>
      <div style="padding: 20px;">${fields}</div>
      ${actions.length > 0 ? `<div style="padding: 16px 20px; background: #f9fafb; border-top: 1px solid #e5e7eb; display: flex; gap: 8px; justify-content: flex-end;">${actions}</div>` : ""}
    </div>
  `;
}

function renderForm(config: TemplateConfig, data: Record<string, unknown>): string {
  const fields = config.fields
    .map((f) => {
      let input = "";
      if (f.format === "select-input") {
        input = `<select style="width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px;"><option value="">Select...</option></select>`;
      } else if (f.format === "number-input") {
        input = `<input type="number" style="width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px;" placeholder="${f.label}">`;
      } else {
        input = `<input type="text" style="width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px;" placeholder="${f.label}">`;
      }

      return `
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 6px;">${f.label}</label>
          ${input}
        </div>
      `;
    })
    .join("");

  const actions = config.actions
    .map((a) => `<button class="widget-btn widget-btn--${a.style}">${a.label}</button>`)
    .join("");

  return `
    <div class="widget-card">
      <div style="padding: 20px; border-bottom: 1px solid #e5e7eb;">
        <h3 style="font-size: 18px; font-weight: 600; color: #111827;">Form</h3>
      </div>
      <div style="padding: 20px;">${fields}</div>
      ${actions.length > 0 ? `<div style="padding: 16px 20px; background: #f9fafb; border-top: 1px solid #e5e7eb; display: flex; gap: 8px; justify-content: flex-end;">${actions}</div>` : ""}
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

function formatValue(value: unknown, format: string): string {
  if (value === undefined || value === null) return "—";
  const str = String(value);

  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value));
    case "number":
      return new Intl.NumberFormat("en-US").format(Number(value));
    case "percentage":
      return `${Number(value)}%`;
    case "date":
      try {
        return new Date(str).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      } catch {
        return str;
      }
    case "datetime":
      try {
        return new Date(str).toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      } catch {
        return str;
      }
    case "badge":
      return renderInlineBadge(str);
    case "boolean":
      return value ? "Yes" : "No";
    default:
      return str;
  }
}

function renderStatusBadge(status: unknown): string {
  if (!status) return "";
  const str = String(status).toLowerCase();
  const colors: Record<string, string> = {
    pending: "background: #fef3c7; color: #92400e;",
    pending_approval: "background: #fef3c7; color: #92400e;",
    active: "background: #d1fae5; color: #065f46;",
    approved: "background: #d1fae5; color: #065f46;",
    rejected: "background: #fee2e2; color: #991b1b;",
    expired: "background: #fee2e2; color: #991b1b;",
  };
  const style = colors[str] || "background: #e5e7eb; color: #374151;";
  const display = String(status).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return `<span style="display: inline-flex; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 500; ${style}">${display}</span>`;
}

function renderInlineBadge(value: string): string {
  return `<span style="display: inline-flex; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 500; background: #e5e7eb; color: #374151;">${value}</span>`;
}
