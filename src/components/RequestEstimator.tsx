/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Calculator, ShieldAlert, Sparkles, AlertCircle } from "lucide-react";

export function RequestEstimator() {
  const [dailyGen, setDailyGen] = useState<number>(2000);
  const [cacheHit, setCacheHit] = useState<number>(5);
  const [selectedModel, setSelectedModel] = useState<"flux" | "sdxl" | "sdxl-lightning" | "sd15">("flux");

  // Constant model specifications
  const modelSpecs = {
    flux: { name: "Flux.1 Schnell", neurons: 4500, label: "Detailed, Ultra-Adherence" },
    sdxl: { name: "Stable Diffusion XL", neurons: 2500, label: "Medium Detail, Generalist" },
    "sdxl-lightning": { name: "SDXL Lightning (4-Step)", neurons: 1500, label: "Fastest Speed, Low Cost" },
    sd15: { name: "Stable Diffusion v1.5", neurons: 1000, label: "Legacy Speed, Standard Details" }
  };

  const currentSpec = modelSpecs[selectedModel];

  // Daily request calculations
  const totalRequests = Math.round(dailyGen * (1 - cacheHit / 100));
  const requestQuotaPercent = (totalRequests / 100000) * 100;

  // Neuron Calculations (Free Workers AI catalog allows 150k neurons per day!)
  const totalNeuronsNeeded = totalRequests * currentSpec.neurons;
  const neuronQuotaPercent = (totalNeuronsNeeded / 150000) * 100;

  return (
    <div className="space-y-6" id="calculator">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Calculator className="h-5 w-5 text-orange-500" />
          Interactive Cost & Quota Estimator
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Simulate traffic load, compute caching behaviors, and evaluate your safety thresholds under the Cloudflare Worker FREE Plan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sliders Input Panel */}
        <div className="lg:col-span-2 border border-slate-100 rounded-xl bg-white p-6 shadow-sm space-y-6">
          <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-400">
            Configure Generation Volume Parameters
          </h3>

          {/* Model selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Image Generation Model Selector
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {(Object.keys(modelSpecs) as Array<keyof typeof modelSpecs>).map((modelId) => (
                <button
                  key={modelId}
                  onClick={() => setSelectedModel(modelId)}
                  className={`p-3 rounded-lg border text-left flex flex-col justify-between h-24 cursor-pointer transition-all ${
                    selectedModel === modelId
                      ? "border-orange-500 bg-orange-50/45 ring-1 ring-orange-500"
                      : "border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <span className="text-[11px] font-bold text-slate-900 block truncate">
                    {modelSpecs[modelId].name}
                  </span>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      {modelSpecs[modelId].neurons.toLocaleString()} neurons
                    </span>
                    <span className="text-[9px] text-slate-400 line-clamp-1 block mt-0.5">
                      {modelSpecs[modelId].label}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Slider 1: Daily Generations */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-700">Daily Generation Traffic</label>
              <span className="text-xs font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                {dailyGen.toLocaleString()} images/day
              </span>
            </div>
            <input
              type="range"
              min="100"
              max="40000"
              step="100"
              value={dailyGen}
              onChange={(e) => setDailyGen(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>100</span>
              <span>20k</span>
              <span>40k</span>
            </div>
          </div>

          {/* Slider 2: Caching Efficiency */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                Duplicate Request Cache Hit Ratio
                <span className="text-[10px] font-normal text-slate-400">(prompts exactly duplicated)</span>
              </label>
              <span className="text-xs font-mono font-bold text-slate-700 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded animate-pulse">
                {cacheHit}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={cacheHit}
              onChange={(e) => setCacheHit(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0% (Default for dynamic prompts)</span>
              <span>25%</span>
              <span>50%</span>
            </div>
          </div>
        </div>

        {/* Computations Result Panel */}
        <div className="border border-slate-100 rounded-xl bg-slate-950 p-6 text-white flex flex-col justify-between">
          <div className="space-y-5">
            <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-400 border-b border-white/10 pb-3">
              Daily Resource Computations
            </h3>

            {/* Calculations 1: Worker Request Consumption */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Total CF Worker Requests</span>
                <span className="font-mono font-bold text-white">{totalRequests.toLocaleString()} / day</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    requestQuotaPercent >= 100 
                      ? "bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" 
                      : requestQuotaPercent > 80 
                      ? "bg-amber-500" 
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(requestQuotaPercent, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono">
                <span className={requestQuotaPercent > 100 ? "text-rose-400" : "text-slate-400"}>
                  {requestQuotaPercent.toFixed(1)}% of free tier safety limit
                </span>
                <span className="text-slate-500">100,000 max</span>
              </div>
            </div>

            {/* Calculations 2: Workers AI Neuron Limits */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Workers AI Neurons</span>
                <span className="font-mono font-bold text-white">
                  {totalNeuronsNeeded.toLocaleString()} / day
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    neuronQuotaPercent >= 100 
                      ? "bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" 
                      : neuronQuotaPercent > 80 
                      ? "bg-amber-500" 
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(neuronQuotaPercent, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono">
                <span className={neuronQuotaPercent > 100 ? "text-rose-400" : "text-slate-400"}>
                  {neuronQuotaPercent.toFixed(1)}% of free Workers AI Allocation
                </span>
                <span className="text-slate-500">150,000 max</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 space-y-3">
            {totalRequests < 100000 && totalNeuronsNeeded < 150000 ? (
              <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-lg p-3 flex gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-[11px] text-emerald-300 leading-normal font-medium">
                  <strong>Safe Zone:</strong> Your active configuration compiles entirely inside Cloudflare's daily free tiers for both Workers execution and AI binding neurons!
                </span>
              </div>
            ) : (
              <div className="bg-rose-950/40 border border-rose-800/50 rounded-lg p-3 flex gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="text-[11px] text-rose-300 leading-normal font-medium">
                  <strong>Overage Risk:</strong> Your usage parameters cross Cloudflare limits. Traffic beyond these metrics incurs minor charges ($0.15/million requests). Re-target model selectors or scale.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Hidden multiplier Warnings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-amber-50/40 border border-amber-100 rounded-xl p-5">
        <div className="flex gap-2.5">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-slate-800">CORS Preflight Requests (Caution)</h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-normal">
              For client SDKs, browsers run an initial <code>OPTIONS</code> request before executing the actual POST generator. This doubles request count! Set strict caching headers on the preflight response to bypass subsequent options checks.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-slate-800">Avoid Dynamic Translations Inside Worker</h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-normal">
              Running a llama model inside the same prompt lifecycle to translate inputs to English triples response delays and adds to CPU overhead. Pass translated inputs from clients to keep worker cycles lightweight!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
