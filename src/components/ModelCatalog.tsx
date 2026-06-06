/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Award, Zap, ShieldAlert, Sparkles } from "lucide-react";

export function ModelCatalog() {
  return (
    <div className="space-y-6" id="model-catalog">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Award className="h-5 w-5 text-orange-500" />
          Workers AI Image Model Comparison
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Compare latency profiles, prompt alignment capabilities, and neuron budgets to make informed architectural decisions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Model 1: Flux.1 Schnell */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-orange-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl font-mono tracking-wider">
            PREMIER
          </div>
          <div>
            <span className="text-[10px] font-mono text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded font-bold">
              @cf/black-forest-labs/flux-1-schnell
            </span>
            <h3 className="text-sm font-bold text-slate-900 mt-2">Flux.1 Schnell</h3>
            <p className="text-[11px] text-slate-500 mt-1 lines-clamp-2">
              Next-generation high-definition synthesis. Exceptional styling, photorealism, and textual rendering.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-50 pt-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Prompt Adherence:</span>
              <span className="font-bold text-slate-800">10 / 10</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Speed (Latency):</span>
              <span className="font-bold text-amber-600">~6.5s (Slow)</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Neuron Cost:</span>
              <span className="font-mono text-emerald-600 font-bold">4,500 nrn</span>
            </div>
          </div>

          <div className="text-[10px] space-y-1 pt-1">
            <span className="text-slate-600 font-bold block uppercase tracking-wider">Ideal for:</span>
            <p className="text-slate-500 leading-normal">
              Ultra-reliable renders, crisp textual overlays, photorealistic avatars, and high-fidelity product representations.
            </p>
          </div>
        </div>

        {/* Model 2: SD-XL Base */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow relative">
          <div>
            <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded font-bold">
              @cf/stabilityai/stable-diffusion-xl-base-1.0
            </span>
            <h3 className="text-sm font-bold text-slate-900 mt-2">Stable Diffusion XL</h3>
            <p className="text-[11px] text-slate-500 mt-1 lines-clamp-2">
              High-resolution cinematic aesthetics with fine control metrics over visual aspects and styles.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-50 pt-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Prompt Adherence:</span>
              <span className="font-bold text-slate-800">8 / 10</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Speed (Latency):</span>
              <span className="font-bold text-amber-600">~4.2s</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Neuron Cost:</span>
              <span className="font-mono text-emerald-600 font-bold">2,500 nrn</span>
            </div>
          </div>

          <div className="text-[10px] space-y-1 pt-1">
            <span className="text-slate-600 font-bold block uppercase tracking-wider">Ideal for:</span>
            <p className="text-slate-500 leading-normal">
              Cinematic landscape generation, general illustration tasks, rich concepts, and artistic canvas overlays.
            </p>
          </div>
        </div>

        {/* Model 3: SDXL Lightning */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl font-mono tracking-wider">
            SPEED CHAMP
          </div>
          <div>
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
              @cf/bytedance/stable-diffusion-xl-lightning
            </span>
            <h3 className="text-sm font-bold text-slate-900 mt-2">SDXL Lightning</h3>
            <p className="text-[11px] text-slate-500 mt-1 lines-clamp-2">
              High-speed image generation using 4-step progressive distillation. Cuts latency down significantly.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-50 pt-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Prompt Adherence:</span>
              <span className="font-bold text-slate-800">7.5 / 10</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Speed (Latency):</span>
              <span className="font-bold text-emerald-600">~1.2s (Fast)</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Neuron Cost:</span>
              <span className="font-mono text-emerald-600 font-bold">1,500 nrn</span>
            </div>
          </div>

          <div className="text-[10px] space-y-1 pt-1">
            <span className="text-slate-600 font-bold block uppercase tracking-wider">Ideal for:</span>
            <p className="text-slate-500 leading-normal">
              Interactive high-speed chatbots, real-time typing preview dashboards, and lower execution overage costs.
            </p>
          </div>
        </div>

        {/* Model 4: SD v1.5 */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow relative">
          <div>
            <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded font-bold">
              @cf/stabilityai/stable-diffusion-v1-5-img2img
            </span>
            <h3 className="text-sm font-bold text-slate-900 mt-2">SD v1.5 img2img</h3>
            <p className="text-[11px] text-slate-500 mt-1 lines-clamp-2">
              Legacy standard image generation framework. Low neural activation cost, suitable for standard transformations.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-50 pt-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Prompt Adherence:</span>
              <span className="font-bold text-slate-800">6.5 / 10</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Speed (Latency):</span>
              <span className="font-bold text-slate-700">~1.8s</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Neuron Cost:</span>
              <span className="font-mono text-emerald-600 font-bold">1,000 nrn</span>
            </div>
          </div>

          <div className="text-[10px] space-y-1 pt-1">
            <span className="text-slate-600 font-bold block uppercase tracking-wider">Ideal for:</span>
            <p className="text-slate-500 leading-normal">
              Basic text-to-image or image-to-image retro modeling, lightweight test suites, and legacy compatibility mappings.
            </p>
          </div>
        </div>

      </div>

      <div className="border border-indigo-100 bg-indigo-50/30 rounded-xl p-5 flex gap-3">
        <Sparkles className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5 animate-pulse" />
        <div className="text-xs text-indigo-950 font-medium leading-relaxed">
          <strong>Architect recommendation:</strong> Always configure your client SDK to use 
          <code className="mx-1 bg-white border border-indigo-150 px-1 py-0.5 rounded text-[11px] text-indigo-700 font-mono font-bold">"model": "flux"</code> 
          for high-quality aesthetic output assets. If your dashboard uses real-time chat preview panels where rendering speed matters 
          more than detailed lettering, dynamically transition your client parameters to 
          <code className="mx-1 bg-white border border-indigo-150 px-1 py-0.5 rounded text-[11px] text-indigo-700 font-mono font-bold">"model": "sd-xl-lightning"</code>.
        </div>
      </div>
    </div>
  );
}
