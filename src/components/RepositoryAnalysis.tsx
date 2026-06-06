/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Check, AlertTriangle, Lightbulb, Code, BookOpen } from "lucide-react";

export function RepositoryAnalysis() {
  return (
    <div className="space-y-8" id="repo-analysis">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-orange-500" />
          Reference Repository Analysis
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Deconstructing open-source implementations to build an optimized, secure, and production-grade Cloudflare Worker foundation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Repo 1: isNan909/cloudflare-img-gen */}
        <div className="border border-[#1E1E24] rounded-xl bg-[#121214] p-6 shadow-md hover:border-zinc-700/60 transition-colors">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-4">
            <div>
              <span className="text-xs font-mono text-orange-400 uppercase tracking-wider bg-orange-950/40 border border-orange-900/30 px-2 py-0.5 rounded-full font-bold">
                Repo 1 Analysis
              </span>
              <h3 className="text-base font-bold text-white mt-1.5">isNan909/cloudflare-img-gen</h3>
            </div>
            <a 
              href="https://github.com/isNan909/cloudflare-img-gen" 
              target="_blank" 
              rel="noreferrer" 
              className="text-xs text-zinc-550 hover:text-orange-450 font-mono transition-colors"
            >
              Source ↗
            </a>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Functional Intent</h4>
              <p className="text-zinc-400 text-sm mt-1">
                A simple, direct REST interface built as an OpenAI image generation proxy using Workers AI, delivering standard text-to-image conversion.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="bg-emerald-950/10 p-3 rounded-lg border border-emerald-900/30">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <Check className="h-3 w-3" /> Strengths & Lessons
                </span>
                <ul className="text-xs text-emerald-300 space-y-1.5 mt-1.5 list-disc list-inside leading-relaxed">
                  <li>Direct Workers AI binding calls.</li>
                  <li>Explicit base64 conversion format.</li>
                  <li>Simple routing logic keeps cold starts low.</li>
                </ul>
              </div>

              <div className="bg-amber-950/10 p-3 rounded-lg border border-amber-900/30">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Weaknesses & Risks
                </span>
                <ul className="text-xs text-amber-300 space-y-1.5 mt-1.5 list-disc list-inside leading-relaxed">
                  <li>Incomplete query/body format validaton.</li>
                  <li>Lacks fallback-handling for unstable AI bindings.</li>
                  <li>Sub-optimal response caching.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Repo 2: saurav-z/free-image-generation-api */}
        <div className="border border-[#1E1E24] rounded-xl bg-[#121214] p-6 shadow-md hover:border-zinc-700/60 transition-colors">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-4">
            <div>
              <span className="text-xs font-mono text-orange-400 uppercase tracking-wider bg-orange-950/40 border border-orange-900/30 px-2 py-0.5 rounded-full font-bold">
                Repo 2 Analysis
              </span>
              <h3 className="text-base font-bold text-white mt-1.5">saurav-z/free-image-generation-api</h3>
            </div>
            <a 
              href="https://github.com/saurav-z/free-image-generation-api" 
              target="_blank" 
              rel="noreferrer" 
              className="text-xs text-zinc-550 hover:text-orange-450 font-mono transition-colors"
            >
              Source ↗
            </a>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Functional Intent</h4>
              <p className="text-zinc-400 text-sm mt-1">
                A multi-model routing setup aiming to mimic several providers. Integrates various model tags and translation utilities to enrich prompt inputs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="bg-emerald-950/10 p-3 rounded-lg border border-emerald-900/30">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <Check className="h-3 w-3" /> Strengths & Lessons
                </span>
                <ul className="text-xs text-emerald-300 space-y-1.5 mt-1.5 list-disc list-inside leading-relaxed">
                  <li>Dynamic model selector routing system.</li>
                  <li>CORS custom setups for client SDKs.</li>
                  <li>Elegant string sanitizers for prompt parameters.</li>
                </ul>
              </div>

              <div className="bg-amber-950/10 p-3 rounded-lg border border-amber-900/30">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Weaknesses & Risks
                </span>
                <ul className="text-xs text-amber-300 space-y-1.5 mt-1.5 list-disc list-inside leading-relaxed">
                  <li>Proxy chains multiply network overhead.</li>
                  <li>Translation middleware consumes extra requests.</li>
                  <li>Weak standard API authentication rules.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compiled Architecture Synthesis */}
      <div className="bg-[#121214] border border-[#1E1E24] rounded-xl p-6 shadow-md">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-zinc-800/40 pb-2.5">
          <Lightbulb className="h-4 w-4 text-orange-500 animate-pulse" />
          The Optimized Blueprint Synthesis
        </h3>
        <p className="text-xs text-zinc-400 mt-3 leading-relaxed">
          Based on the reference code, an ideal free-tier Cloudflare Worker must completely avoid <strong>proxy chains</strong> and 
          <strong> translation pipelines</strong>. Translating prompts using an LLM model before feed-forwarding to Stable Diffusion doubles 
          request consumption (WAF + LLM Request + SD Request + JSON Response), which halves daily quotas. 
          Our architecture executes a direct <strong>In-Worker AI Binding Pipeline</strong>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-[#16161A] p-4 rounded-lg border border-[#1E1E24] shadow-md hover:border-zinc-800 transition-colors">
            <span className="text-xs font-mono font-bold text-zinc-200">1. Raw Stream to Base64</span>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Maintains full control of memory structures. Converts binary raw streams directly inside the Worker's memory pool to base64, preserving format.
            </p>
          </div>
          <div className="bg-[#16161A] p-4 rounded-lg border border-[#1E1E24] shadow-md hover:border-zinc-800 transition-colors">
            <span className="text-xs font-mono font-bold text-zinc-200">2. Single-Pass Execution</span>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              WAF check, strict security verification, payload parsing, and direct binding execution take place in a single Worker process—limiting requests to exactly 1 per generation.
            </p>
          </div>
          <div className="bg-[#16161A] p-4 rounded-lg border border-[#1E1E24] shadow-md hover:border-zinc-800 transition-colors">
            <span className="text-xs font-mono font-bold text-zinc-200">3. Unified Errors</span>
            <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
              Standardizes system-failure stack outputs to OpenAI error payloads (<code className="bg-black/30 text-[#d946ef] px-1 py-0.5 rounded text-[10px]">{"{ error: { message: ... } }"}</code>), preventing client failures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
