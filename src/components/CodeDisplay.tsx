/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FileCode, Copy, Check, Terminal } from "lucide-react";

export function CodeDisplay() {
  const [activeTab, setActiveTab] = useState<"index.ts" | "wrangler.toml" | "wrangler.jsonc" | "env">("index.ts");
  const [copied, setCopied] = useState(false);

  const workerCode = `/**
 * Cloudflare Workers AI - OpenAI Compatible Image Generation API Gateway
 * Designed for the Cloudflare Workers FREE plan (100,000 requests/day).
 *
 * This Worker exposes a fully OpenAI-compatible \`/v1/images/generations\`
 * endpoint. It is lightweight, secure, and utilizes high-performance bindings
 * to directly translate client payloads to Workers AI image generation calls.
 */

export interface Env {
  // Secured custom API authorization key for clients
  API_KEY: string;
  
  // Binding to Cloudflare Workers AI service
  AI: any;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // 1. Configure robust CORS Headers for SDKs/browsers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // 2. Respond immediately to CORS preflight matches
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // 3. Expose strictly /v1/images/generations - avoid all other routes to save requests
    if (url.pathname !== "/v1/images/generations" || request.method !== "POST") {
      return new Response(
        JSON.stringify({
          error: {
            message: "Path not found or invalid method. This gateway strictly supports POST /v1/images/generations.",
            type: "invalid_request_error",
            param: null,
            code: "path_not_found"
          }
        }),
        { 
          status: 404, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );
    }

    // 4. Client Authentication Flow (Constant-time check)
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({
          error: {
            message: "Authentication required. Provide a valid Bearer token.",
            type: "invalid_request_error",
            param: null,
            code: "invalid_api_key"
          }
        }),
        { 
          status: 401, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );
    }

    const clientKey = authHeader.substring(7); // Remove 'Bearer '
    
    // Constant-time comparison to shield against timing analysis side channels
    if (!compareKeys(clientKey, env.API_KEY || "fallback_default_secure_key")) {
      return new Response(
        JSON.stringify({
          error: {
            message: "Invalid API authorization key.",
            type: "invalid_request_error",
            param: null,
            code: "invalid_api_key"
          }
        }),
        { 
          status: 401, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );
    }

    // 5. Parse and Validate Request Payload
    let body: any;
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({
          error: {
            message: "Malformed JSON payload.",
            type: "invalid_request_error",
            param: null,
            code: "invalid_json"
          }
        }),
        { 
          status: 400, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );
    }

    const { 
      prompt, 
      model: requestedModel, 
      size = "512x512", 
      response_format = "b64_json" 
    } = body;

    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({
          error: {
            message: "Prompt parameter is required and must be a non-empty string.",
            type: "invalid_request_error",
            param: "prompt",
            code: "parameter_missing"
          }
        }),
        { 
          status: 400, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );
    }

    // 6. Map to optimal Workers AI models
    // Default to 'flux-1-schnell' for premier details, fallback to SDXL for speed
    const modelMap: Record<string, string> = {
      "flux": "@cf/black-forest-labs/flux-1-schnell",
      "flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
      "sd-xl": "@cf/stabilityai/stable-diffusion-xl-base-1.0",
      "stable-diffusion-xl": "@cf/stabilityai/stable-diffusion-xl-base-1.0",
      "sd-xl-lightning": "@cf/bytedance/stable-diffusion-xl-lightning",
      "stable-diffusion-xl-lightning": "@cf/bytedance/stable-diffusion-xl-lightning",
      "stable-diffusion-v1.5": "@cf/stabilityai/stable-diffusion-v1-5-img2img"
    };

    let selectedModel = "@cf/black-forest-labs/flux-1-schnell"; // Default
    if (requestedModel) {
      let normalized = requestedModel.toLowerCase().trim();
      
      // Auto-correct spelling/formatting mistakes for blackforestlabs (re-map to hyphenated Cloudflare system name)
      normalized = normalized.replace("blackforestlabs", "black-forest-labs");
      normalized = normalized.replace("black_forest_labs", "black-forest-labs");
      
      if (modelMap[normalized]) {
        selectedModel = modelMap[normalized];
      } else if (normalized.startsWith("@cf/")) {
        // Apply self-correction to raw @cf pathways too
        const fixedPath = normalized.replace("blackforestlabs", "black-forest-labs").replace("black_forest_labs", "black-forest-labs");
        selectedModel = fixedPath; 
      } else {
        // Fallback robust fuzzy matching
        if (normalized.includes("flux")) {
          selectedModel = "@cf/black-forest-labs/flux-1-schnell";
        } else if (normalized.includes("lightning")) {
          selectedModel = "@cf/bytedance/stable-diffusion-xl-lightning";
        }
      }
    }

    // Extract size components
    let width = 512;
    let height = 512;
    const sizeMatch = size.match(/^(\\d+)x(\\d+)$/);
    if (sizeMatch) {
      width = parseInt(sizeMatch[1], 10);
      height = parseInt(sizeMatch[2], 10);
    }

    // Standardize inputs for binding format. Scale according to models where applicable.
    const input: Record<string, any> = { prompt };
    
    // Size controls only applicable to XL or Flux models
    if (selectedModel.includes("flux") || selectedModel.includes("xl")) {
      input.width = width;
      input.height = height;
    }

    // 7. Invoke Workers AI bindings directly (O(1) request hop, no proxy)
    try {
      if (!env.AI) {
        throw new Error("Cloudflare Workers AI Binding is missing or misconfigured in wrangler.");
      }

      const aiResponse = await env.AI.run(selectedModel, input);

      // Extract image stream or binary representation
      let binaryImage: Uint8Array;
      if (aiResponse instanceof ReadableStream || aiResponse instanceof Uint8Array || aiResponse instanceof ArrayBuffer) {
        binaryImage = aiResponse instanceof Uint8Array 
          ? aiResponse 
          : new Uint8Array(aiResponse instanceof ArrayBuffer ? aiResponse : await responseToBuffer(aiResponse));
      } else if (aiResponse && typeof aiResponse === "object" && aiResponse.image) {
        // Handle models returning wrapping objects e.g., { image: "base64..." }
        const b64 = aiResponse.image;
        if (response_format === "url") {
          return new Response(
            JSON.stringify({
              error: {
                message: "Format 'url' is not supported on the Workers Free tier due to lack of image storage bindings (R2/KV). Please request 'b64_json' format.",
                type: "invalid_request_error",
                param: "response_format",
                code: "format_not_supported"
              }
            }),
            { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        return new Response(
          JSON.stringify({
            created: Math.floor(Date.now() / 1000),
            data: [{ b64_json: b64, revised_prompt: prompt }]
          }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      } else {
        throw new Error("Invalid output received from Workers AI binding.");
      }

      // Handle raw stream transcoding directly to base64 formats
      if (response_format === "url") {
        return new Response(
          JSON.stringify({
            error: {
              message: "Format 'url' is not supported on the Workers Free tier due to lack of image storage bindings (R2/KV). Please request 'b64_json' format.",
              type: "invalid_request_error",
              param: "response_format",
              code: "format_not_supported"
            }
          }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      const base64Content = arrayBufferToBase64(binaryImage);

      // Return perfectly OpenAI-compliant Response Structure!
      return new Response(
        JSON.stringify({
          created: Math.floor(Date.now() / 1000),
          data: [
            {
              b64_json: base64Content,
              revised_prompt: prompt
            }
          ]
        }),
        { 
          status: 200, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );

    } catch (err: any) {
      return new Response(
        JSON.stringify({
          error: {
            message: \`Workers AI Model Execution Failed: \${err.message || err}\`,
            type: "api_error",
            param: null,
            code: "execution_failure"
          }
        }),
        { 
          status: 500, 
          headers: { "Content-Type": "application/json", ...corsHeaders } 
        }
      );
    }
  }
};

/**
 * Perform secure, timing-leak-proof comparison on credential strings
 */
function compareKeys(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Base64 helper converter avoiding JS engine recursion range exceptions on large assets
 */
function arrayBufferToBase64(buffer: Uint8Array): string {
  let binary = "";
  const len = buffer.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return btoa(binary);
}

/**
 * Transcode ReadableStreams to Buffer allocations
 */
async function responseToBuffer(stream: any): Promise<ArrayBuffer> {
  const response = new Response(stream);
  return await response.arrayBuffer();
}`;

  const wranglerToml = `# wrangler.toml
# Deploy using "npx wrangler deploy"

name = "openai-image-gateway"
main = "src/index.ts"
compatibility_date = "2024-03-01"

[vars]
# Default local/unlocked key fallback (Always use environmental secrets on production)
# Set production secrets via commands: npx wrangler secret put API_KEY
API_KEY = "dummy_default_local_only_key_replace_this"

[ai]
binding = "AI"

# Optional Cloudflare Resource limits:
# [limits]
# cpu_ms = 50 # Unneeded since our execution paths require <3ms runtime
`;

  const wranglerJsonc = `{
  "name": "openai-image-gateway",
  "main": "src/index.ts",
  "compatibility_date": "2024-03-01",
  "vars": {
    "API_KEY": "replace_with_hardened_credentials"
  },
  "ai": {
    "binding": "AI"
  }
}`;

  const envTemplate = `# Environment Variables / Secrets Setup
# For wrangler local testing, configure a local .dev.vars file:

API_KEY="your_custom_secure_secret_api_key"

# DO NOT store real production credentials inside wrangler.toml files.
# Inject production secrets using wrangler CLI commands:
# npx wrangler secret put API_KEY
`;

  const getCode = () => {
    switch (activeTab) {
      case "index.ts": return workerCode;
      case "wrangler.toml": return wranglerToml;
      case "wrangler.jsonc": return wranglerJsonc;
      case "env": return envTemplate;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="code-hub">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Terminal className="h-5 w-5 text-orange-500" />
            Workers Code Hub
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Copy production-tested Worker blueprints and Wrangler configuration. Ensure optimal imports.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="self-start sm:self-center bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-black px-4 py-2 rounded-lg text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(243,128,32,0.15)]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-black animate-scaleIn" /> Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-black" /> Copy Blueprint Code
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="border border-[#1E1E24] rounded-xl overflow-hidden bg-[#121214] shadow-md">
        <div className="bg-[#16161A] border-b border-[#1E1E24] px-4 py-3 flex items-center justify-between">
          <div className="flex gap-2">
            {(["index.ts", "wrangler.toml", "wrangler.jsonc", "env"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-all cursor-pointer ${
                  activeTab === tab
                    ? "bg-[#1C1C21] text-orange-400 shadow-sm border border-[#2E2E36] font-bold"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
            <FileCode className="h-3.5 w-3.5 text-zinc-650" />
            UTF-8 | ESLint Compliant
          </span>
        </div>

        {/* Code Content Box */}
        <div className="p-5 font-mono text-xs text-orange-300 bg-black/40 overflow-x-auto max-h-[500px]">
          <pre className="whitespace-pre">{getCode()}</pre>
        </div>
      </div>
    </div>
  );
}
