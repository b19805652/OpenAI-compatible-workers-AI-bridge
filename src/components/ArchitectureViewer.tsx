/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Server, ShieldCheck, Zap, ArrowRight, RefreshCw, Layers } from "lucide-react";

export function ArchitectureViewer() {
  return (
    <div className="space-y-8" id="architecture">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Layers className="h-5 w-5 text-orange-500" />
          Gateway Architecture Design
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          A zero-overhead, highly optimized single-hop pipeline designed to handle OpenAI SDK integrations under the Cloudflare Free Plan.
        </p>
      </div>

      {/* Visual Pipeline flow */}
      <div className="bg-[#121214] border border-[#1E1E24] rounded-xl p-6 lg:p-8 shadow-md">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6 text-center">
          Single-Hop Execution Path (1 Request = 1 Generation)
        </h3>

        <div className="flex flex-col xl:flex-row gap-4 xl:gap-2 items-stretch xl:items-center justify-between">
          
          {/* STEP 1 */}
          <div className="flex-1 bg-[#16161A] border border-[#1E1E24] rounded-xl p-4 shadow-md flex flex-col items-center text-center relative hover:border-zinc-800 transition-colors">
            <div className="h-10 w-10 rounded-full bg-orange-950/40 text-orange-400 border border-orange-900/30 flex items-center justify-center font-bold text-sm mb-3">
              1
            </div>
            <h4 className="text-xs font-bold text-white">OpenAI SDK Client</h4>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Launches standard POST payload to <code className="bg-black/30 border border-zinc-900 px-1 rounded text-[10px] text-[#e11d48]">/v1/images/generations</code>.
            </p>
          </div>

          <div className="hidden xl:flex items-center text-zinc-700">
            <ArrowRight className="h-5 w-5 animate-pulse" />
          </div>

          {/* STEP 2 */}
          <div className="flex-1 bg-[#16161A] border border-[#1E1E24] rounded-xl p-4 shadow-md flex flex-col items-center text-center relative hover:border-zinc-800 transition-colors">
            <span className="absolute top-2 right-2 text-[9px] bg-emerald-950/40 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold border border-emerald-900/30">
              WAF Filter
            </span>
            <div className="h-10 w-10 rounded-full bg-zinc-850 text-zinc-300 flex items-center justify-center font-bold text-sm mb-3">
              2
            </div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-emerald-400" /> Web App Firewall
            </h4>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Cloudflare Edge blocks suspicious requests at 0 cost. Custom WAF rate-limits anomalous client endpoints.
            </p>
          </div>

          <div className="hidden xl:flex items-center text-zinc-700">
            <ArrowRight className="h-5 w-5 animate-pulse" />
          </div>

          {/* STEP 3 */}
          <div className="flex-1 bg-[#16161A] border border-[#1E1E24] rounded-xl p-4 shadow-md flex flex-col items-center text-center relative hover:border-zinc-800 transition-colors">
            <span className="absolute top-2 right-2 text-[9px] bg-orange-950/40 text-orange-400 px-1.5 py-0.5 rounded font-mono font-bold border border-orange-900/30">
              Worker
            </span>
            <div className="h-10 w-10 rounded-full bg-zinc-850 text-zinc-300 flex items-center justify-center font-bold text-sm mb-3">
              3
            </div>
            <h4 className="text-xs font-bold text-white">CORS & Token Auth</h4>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Inspects Bearer Authorization Token using high-speed constant-time comparison to prevent timing side channels.
            </p>
          </div>

          <div className="hidden xl:flex items-center text-zinc-700">
            <ArrowRight className="h-5 w-5 animate-pulse" />
          </div>

          {/* STEP 4 */}
          <div className="flex-1 bg-[#16161A] border border-[#1E1E24] rounded-xl p-4 shadow-md flex flex-col items-center text-center relative text-zinc-300 hover:border-zinc-800 transition-colors">
            <span className="absolute top-2 right-2 text-[9px] bg-gradient-to-r from-orange-400 to-orange-500 text-black px-1.5 py-0.5 rounded font-mono font-black border border-[#2E2E36] shadow-sm">
              Workers AI
            </span>
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 text-black flex items-center justify-center font-black text-sm mb-3 shadow-[0_0_12px_rgba(243,128,32,0.3)]">
              4
            </div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1">
              <Zap className="h-3 w-3 text-amber-400" /> Direct Bindings
            </h4>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Zero fetched proxies. Directly sends inputs into selected image generation binding (e.g., Stable Diffusion or Flux).
            </p>
          </div>

          <div className="hidden xl:flex items-center text-zinc-700">
            <ArrowRight className="h-5 w-5 animate-pulse" />
          </div>

          {/* STEP 5 */}
          <div className="flex-1 bg-[#16161A] border border-[#1E1E24] rounded-xl p-4 shadow-md flex flex-col items-center text-center relative hover:border-zinc-800 transition-colors">
            <div className="h-10 w-10 rounded-full bg-zinc-850 text-zinc-300 flex items-center justify-center font-bold text-sm mb-3">
              5
            </div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1">
              <RefreshCw className="h-3 w-3 text-zinc-500 animate-spin-slow" /> Format Transcoder
            </h4>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Yields binary array stream, base64 encodes memory buff directly, and packs OpenAI response payload format.
            </p>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Constraints & Limits */}
        <div className="border border-[#1E1E24] rounded-xl bg-[#121214] p-6 shadow-md">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-zinc-800/40 pb-2.5">
            <Server className="h-4 w-4 text-zinc-400" />
            Free Plan Constraints & Optimizations
          </h3>
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0 shadow-[0_0_8px_#F38020]" />
              <div>
                <h4 className="text-xs font-bold text-zinc-200">10ms CPU Runtime Safety</h4>
                <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                  The free plan has limits on CPU execution duration. Our worker offsets heavy decoding. Prompt parsing, array buffer wrapping, and token identification require &lt;2ms CPU.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-1 h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0 shadow-[0_0_8px_#F38020]" />
              <div>
                <h4 className="text-xs font-bold text-zinc-200">No Image storage required</h4>
                <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                  Instead of storing generated binary images in R2, KV, or durable storage (which generates chargeable operations or proxy overhead), images are compressed and transcoded directly into <code>b64_json</code> values.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-1 h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0 shadow-[0_0_8px_#F38020]" />
              <div>
                <h4 className="text-xs font-bold text-zinc-200">Constant-Time Token Validation</h4>
                <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                  Workers analyze and compare requested Bearer certificates using bitwise checks, ensuring authorization verification is ultra-fast and immune to standard timing attacks.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* OpenAI Endpoint Mapping */}
        <div className="border border-[#1E1E24] rounded-xl bg-[#121214] p-6 shadow-md">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-zinc-800/40 pb-2.5">
            <Server className="h-4 w-4 text-zinc-400" />
            OpenAI API Payload Specification
          </h3>
          <div className="mt-4 space-y-3 font-mono text-[11px]">
            <div className="border-b border-zinc-800/40 pb-2">
              <span className="text-emerald-400 font-bold uppercase mr-2">[POST]</span>
              <span className="text-zinc-200">/v1/images/generations</span>
            </div>

            <div className="space-y-1.5 mt-2">
              <div className="text-zinc-500 uppercase tracking-wider text-[9px] font-bold">Header Keys</div>
              <div className="text-zinc-305 bg-black/30 p-2.5 rounded border border-zinc-900 leading-relaxed font-mono">
                Authorization: Bearer MY_WORKER_SECRET_KEY<br />
                Content-Type: application/json
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-zinc-500 uppercase tracking-wider text-[9px] font-bold">Standard Body Input</div>
              <div className="text-zinc-305 bg-black/30 p-2.5 rounded border border-zinc-900 whitespace-pre leading-relaxed font-mono">
{`{
  "prompt": "neon vaporwave cyberpunk city",
  "model": "@cf/black-forest-labs/flux-1-schnell",
  "n": 1,
  "size": "512x512",
  "response_format": "b64_json"
}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
