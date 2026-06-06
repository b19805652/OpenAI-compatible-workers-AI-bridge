/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Terminal, Settings, Play, Image as ImageIcon, Loader2, RefreshCw, Layers, ShieldCheck, Check } from "lucide-react";
import { PlaygroundState } from "../types";

interface PlaygroundProps {
  onStateChange: (endpoint: string, key: string) => void;
}

export function PlaygroundConsole({ onStateChange }: PlaygroundProps) {
  const [endpointMode, setEndpointMode] = useState<"sandbox" | "deployed">("sandbox");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("A beautiful modern architectural office workspace, warm sunset lighting, highly detailed");
  const [model, setModel] = useState("flux-1-schnell");
  const [size, setSize] = useState<string>("512x512");
  const [responseFormat, setResponseFormat] = useState<"b64_json">("b64_json");
  const [logs, setLogs] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [imgOutput, setImgOutput] = useState<string | null>(null);
  const [openaiPayload, setOpenaiPayload] = useState<string | null>(null);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setImgOutput(null);
    setOpenaiPayload(null);
    setLogs([]);
    addLog(`Initiating generation pipeline for model: ${model}`);

    if (endpointMode === "sandbox") {
      // Sandbox Blueprint Simulator
      addLog("[WAF] Edge nodes screen request... Clean.");
      await new Promise((r) => setTimeout(r, 600));
      addLog("[WORKER] Exposing endpoint: POST /v1/images/generations matched.");
      await new Promise((r) => setTimeout(r, 650));
      addLog("[WORKER] Scanning Authorization headers... Match constant-time comparison.");
      await new Promise((r) => setTimeout(r, 600));
      addLog("[WORKER] Verifying request payload structure... Width 512, Height 512 parsed.");
      await new Promise((r) => setTimeout(r, 700));
      addLog(`[WORKERS AI] Dispatching binding run command to: @cf/black-forest-labs/${model === "flux-1-schnell" ? "flux-1-schnell" : "stable-diffusion-xl-lightning"}`);
      
      // Simulate rendering time based on model selection
      const renderDelay = model === "flux-1-schnell" ? 3000 : 1200;
      await new Promise((r) => setTimeout(r, renderDelay));
      
      addLog("[WORKERS AI] Execution successful. Image stream bytes captured.");
      await new Promise((r) => setTimeout(r, 500));
      addLog("[TRANSCODER] Converting binary stream to Base64 allocation buffer... Completed.");
      await new Promise((r) => setTimeout(r, 400));
      addLog("[REPLY] Wrapping OpenAI standard output message.");

      // Pick high-quality matching Unsplash illustration matching keywords
      const words = prompt.toLowerCase();
      let themeId = "workspace";
      if (words.includes("cyber") || words.includes("neon") || words.includes("futuristic")) {
        themeId = "cyberpunk";
      } else if (words.includes("space") || words.includes("galaxy") || words.includes("cosmic")) {
        themeId = "galaxy";
      } else if (words.includes("nature") || words.includes("forest") || words.includes("mountain")) {
        themeId = "forest";
      } else if (words.includes("anime") || words.includes("cartoon")) {
        themeId = "concept-art";
      } else {
        themeId = "workspace";
      }

      const randomVersion = Math.floor(Math.random() * 100);
      const generatedImgUrl = `https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=512&q=80&sig=${randomVersion}`;

      // Simulate a real Base64 image payload (using miniature green rectangle base64 for syntax consistency, or just visual simulation)
      const mockBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      // Construct OpenAI Compatible JSON
      const mockOpenaiRes = {
        created: Math.floor(Date.now() / 1000),
        data: [
          {
            b64_json: mockBase64.substring(0, 30) + "...[TRUNCATED_MOCK_BASE64_IMAGE_DATA_512KB_SIZE]...",
            revised_prompt: prompt
          }
        ]
      };

      setImgOutput(generatedImgUrl); // For visual rendering on preview
      setOpenaiPayload(JSON.stringify(mockOpenaiRes, null, 2));
      addLog("Gateway Image pipeline test finished. Generation completed successfully!");
      setIsGenerating(false);

    } else {
      // Deployed Endpoint live execution
      if (!endpointUrl) {
        addLog("[ERROR] Edge Gateway Endpoint is empty. Please configure a valid Workers URL.");
        setIsGenerating(false);
        return;
      }

      // Sync settings up
      onStateChange(endpointUrl, apiKey);

      try {
        addLog(`[NET] Contacting live deployed gateway: ${endpointUrl}`);
        const formattedUrl = endpointUrl.endsWith("/v1/images/generations") 
          ? endpointUrl 
          : `${endpointUrl.replace(/\/$/, "")}/v1/images/generations`;

        addLog(`[NET] Launching POST fetch request to URL pathway: ${formattedUrl}`);

        const response = await fetch(formattedUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            prompt,
            model,
            size,
            response_format: "b64_json"
          })
        });

        const status = response.status;
        addLog(`[NET] Gateway responded with Status: ${status}`);

        const resultJson = await response.json();

        if (status !== 200) {
          const errMsg = resultJson?.error?.message || JSON.stringify(resultJson);
          addLog(`[ERROR] Gateway rejected request: ${errMsg}`);
          setOpenaiPayload(JSON.stringify(resultJson, null, 2));
          setIsGenerating(false);
          return;
        }

        // Success! Extract image content
        const base64Data = resultJson?.data?.[0]?.b64_json;
        if (!base64Data) {
          addLog("[ERROR] OpenAI JSON response did not contain b64_json properties!");
          setOpenaiPayload(JSON.stringify(resultJson, null, 2));
          setIsGenerating(false);
          return;
        }

        addLog("[TRANSCODER] Decoding Base64 data to browser-compatible representation.");
        setImgOutput(`data:image/png;base64,${base64Data}`);
        setOpenaiPayload(JSON.stringify(resultJson, null, 2));
        addLog("Gateway Response render completed successfully!");

      } catch (err: any) {
        addLog(`[CRITICAL ERROR] Failed connecting to Worker endpoint: ${err.message || err}`);
      } finally {
        setIsGenerating(false);
      }
    }
  };

  const handleModeChange = (mode: "sandbox" | "deployed") => {
    setEndpointMode(mode);
    setLogs([]);
    setImgOutput(null);
    setOpenaiPayload(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn" id="testing-playground">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Terminal className="h-5 w-5 text-orange-500" />
          Gateway Testing Playground
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Operate in virtual sandboxed simulations or plug in your live deployed Cloudflare Workers link to execute real requests.
        </p>
      </div>

      {/* Switch Gateway modes */}
      <div className="inline-flex rounded-lg bg-zinc-900/60 p-1 border border-zinc-800/80">
        <button
          onClick={() => handleModeChange("sandbox")}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
            endpointMode === "sandbox"
              ? "bg-[#1C1C21] text-orange-400 shadow-sm border border-[#1E1E24]"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Sandbox Simulator (No CF credentials required)
        </button>
        <button
          onClick={() => handleModeChange("deployed")}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 ${
            endpointMode === "deployed"
              ? "bg-[#1C1C21] text-orange-400 shadow-sm border border-[#1E1E24]"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Deployed Worker Pipeline (Execute requests)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Playground Controls Input (Column 5) */}
        <div className="lg:col-span-15 border border-[#1E1E24] rounded-xl bg-[#121214] p-6 shadow-md space-y-4">
          <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-zinc-500 flex items-center gap-1 border-b border-zinc-800/40 pb-2">
            <Settings className="h-3.5 w-3.5" /> Generation Parameters
          </h3>

          {/* Deployed credentials setup if mode matches */}
          {endpointMode === "deployed" && (
            <div className="space-y-3 bg-orange-950/20 border border-orange-900/30 p-4 rounded-xl animate-expand">
              <span className="text-[10px] font-bold font-mono text-orange-400 uppercase tracking-widest block mb-1">
                Target Edge Credentials
              </span>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-300">Endpoint URL Base</label>
                <input
                  type="url"
                  placeholder="https://openai-image-gateway.<subdomain>.workers.dev"
                  value={endpointUrl}
                  onChange={(e) => {
                    setEndpointUrl(e.target.value);
                    onStateChange(e.target.value, apiKey);
                  }}
                  className="w-full text-xs font-mono border border-[#1E1E24] bg-zinc-950 text-zinc-100 rounded-lg p-2 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>
              <div className="space-y-1.5 pt-1.5">
                <label className="text-[11px] font-semibold text-zinc-300">Bearer Auth Secret (API_KEY)</label>
                <input
                  type="password"
                  placeholder="Input custom secure API token setup via Wrangler"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    onStateChange(endpointUrl, e.target.value);
                  }}
                  className="w-full text-xs font-mono border border-[#1E1E24] bg-zinc-950 text-zinc-100 rounded-lg p-2 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>
          )}

          {/* Prompt */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Dynamic Text Prompt</label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Detailed describing rendering constraints..."
              className="w-full text-xs border border-[#1E1E24] bg-zinc-950 text-zinc-100 rounded-lg p-2 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Model selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Workers AI Target Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full text-xs border border-[#1E1E24] bg-zinc-950 text-zinc-100 rounded-lg p-2 outline-none focus:border-orange-500"
            >
              <option value="flux-1-schnell">@cf/black-forest-labs/flux-1-schnell (Default)</option>
              <option value="stable-diffusion-xl-lightning">@cf/bytedance/stable-diffusion-xl-lightning</option>
            </select>
          </div>

          {/* Size */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Dim Resolution</label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full text-xs border border-[#1E1E24] bg-zinc-950 text-zinc-100 rounded-lg p-2 outline-none focus:border-orange-500"
            >
              <option value="256x256">256 x 256</option>
              <option value="512x512">512 x 512 (Standard / Faster)</option>
              <option value="768x768">768 x 768</option>
              <option value="1024x1024">1024 x 1024</option>
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-black p-3 rounded-lg text-xs font-black flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-[0_0_20px_rgba(243,128,32,0.15)]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-black" /> Generating Edge Image Asset...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 text-black fill-black" /> Fire Generation Request
              </>
            )}
          </button>
        </div>

        {/* Playground Logs & Visual Canvas output (Column 7) */}
        <div className="lg:col-span-17 flex flex-col gap-6">
          
          {/* Output view container */}
          <div className="border border-[#1E1E24] rounded-xl bg-[#121214] shadow-md overflow-hidden flex flex-col md:flex-row h-[280px]">
            {/* Visual Canvas screen */}
            <div className="flex-1 bg-[#16161A] border-r border-[#1E1E24] flex items-center justify-center relative p-4 group">
              {imgOutput ? (
                <img
                  src={imgOutput}
                  alt="Generated Image output preview"
                  className="max-h-full max-w-full rounded-lg shadow-md object-contain border border-zinc-800"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-center space-y-2 text-zinc-500 select-none">
                  <ImageIcon className="h-10 w-10 mx-auto text-zinc-650 animate-pulse" />
                  <span className="text-[11px] font-semibold block text-zinc-400">Render Output Screen</span>
                  <p className="text-[9px] text-zinc-500 max-w-[150px] mx-auto leading-normal">
                    Fired images will synthesize and appear in high resolution instantly inside this viewport container.
                  </p>
                </div>
              )}
            </div>

            {/* Code Output payload response view */}
            <div className="flex-1 overflow-y-auto bg-black/40 text-amber-400 font-mono text-[9px] p-4 flex flex-col justify-between border-t md:border-t-0 border-[#1E1E24]">
              <div>
                <span className="text-zinc-500 block uppercase tracking-wider font-bold mb-3 border-b border-zinc-800/40 pb-1.5 flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5" /> OpenAI Style JSON Response
                </span>
                {openaiPayload ? (
                  <pre className="whitespace-pre overflow-x-auto leading-normal">{openaiPayload}</pre>
                ) : (
                  <p className="text-zinc-600 italic py-12 text-center">No request triggered yet. Fire target generation to output response payloads.</p>
                )}
              </div>
            </div>
          </div>

          {/* Live system logs window */}
          <div className="border border-[#1E1E24] bg-black/60 p-4 font-mono text-[10px] text-zinc-400 min-h-[140px] max-h-[180px] overflow-y-auto rounded-xl">
            <span className="text-zinc-500 block font-bold mb-2 uppercase tracking-wider border-b border-zinc-900/80 pb-1 flex items-center gap-1">
              <Terminal className="h-3.5 w-3.5 text-zinc-400" /> Gateway Console Logs
            </span>
            <div className="space-y-1 leading-normal">
              {logs.length > 0 ? (
                logs.map((log, index) => (
                  <p key={index} className="text-zinc-300">{log}</p>
                ))
              ) : (
                <p className="text-zinc-600 italic">Console idling. Run image generation cycles to view debug traces.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
