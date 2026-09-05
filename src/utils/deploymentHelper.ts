/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DeploymentPayloadInput {
  site_name?: string;
  lead_id?: string;
  client_name?: string;
  clientName?: string;
  domain?: string;
  project_title?: string;
  siteTitle?: string;
  deployment_target?: string;
  industry?: string;
  customHtml?: string;
  html_code?: string;
  customCss?: string;
  customJs?: string;
  pages?: any[];
  metadata?: any;
}

export interface SanitizedDeploymentPayload {
  site_name: string;
  lead_id: string;
  client_name: string;
  domain: string;
  project_title: string;
  deployment_target: string;
  industry: string;
  html_code: string;
  customHtml?: string;
  customCss?: string;
  customJs?: string;
  pages?: any[];
  metadata?: any;
}

/**
 * Converts text into a URL-safe slug
 * Example: "ABC Dental Clinic" -> "abc-dental-clinic"
 */
export function slugify(text: string): string {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/https?:\/\//g, '')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'demo-site';
}

/**
 * Normalizes and guarantees all required deployment fields exist
 */
export function sanitizeDeploymentPayload(input: DeploymentPayloadInput): SanitizedDeploymentPayload {
  const rawClientName = input.client_name || input.clientName || input.site_name || input.project_title || input.siteTitle || 'Demo Client';
  const client_name = rawClientName.trim() || 'Demo Client';

  const site_name = (input.site_name && input.site_name.trim())
    ? slugify(input.site_name)
    : slugify(client_name);

  const lead_id = (input.lead_id && input.lead_id.trim())
    ? input.lead_id.trim()
    : `lead_temp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  const domain = (input.domain && input.domain.trim())
    ? input.domain.trim()
    : `${site_name}.com`;

  const project_title = (input.project_title || input.siteTitle || client_name).trim();

  const deployment_target = (input.deployment_target && input.deployment_target.trim())
    ? input.deployment_target.trim()
    : 'smarterasp';

  const html_code = input.html_code || input.customHtml || `<!DOCTYPE html><html><head><title>${project_title}</title></head><body><h1>${project_title}</h1></body></html>`;

  return {
    site_name,
    lead_id,
    client_name,
    domain,
    project_title,
    deployment_target,
    industry: input.industry || 'Technology & Services',
    html_code,
    customHtml: input.customHtml || html_code,
    customCss: input.customCss,
    customJs: input.customJs,
    pages: input.pages,
    metadata: input.metadata
  };
}

/**
 * Validates deployment inputs before sending request
 */
export function validateDeploymentInput(input: DeploymentPayloadInput): { valid: boolean; error?: string } {
  if (!input) {
    return { valid: false, error: 'Deployment request cannot be empty. Please provide client or project details.' };
  }

  const clientName = (input.client_name || input.clientName || input.site_name || input.project_title || input.siteTitle || '').trim();
  const domain = (input.domain || '').trim();

  if (!clientName && !domain) {
    return { valid: false, error: 'Please enter a Client / Business Name or Domain before starting deployment.' };
  }

  return { valid: true };
}
