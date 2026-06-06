/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ListTodo, ArrowRight, ArrowLeft, Terminal, ShieldAlert } from "lucide-react";

export function DeployInstructions() {
  const [step, setStep] = useState(1);

  const steps = [
    {
      id: 1,
      title: "Initialize Wrangler Project",
      description: "Install Cloudflare Wrangler globally and initialize a new project workspace.",
      command: `# Install Cloudflare wrangler CLI
npm install -g wrangler

# Create a clean Worker project structure
mkdir openai-image-gateway
cd openai-image-gateway
npm init -y
npm install -D typescript @cloudflare/workers-types

# Create source directory
mkdir src`,
      note: "Keep the directory structure simple. We target ESM exports to minimize the memory and start footprints."
    },
    {
      id: 2,
      title: "Configure Wrangler Manifest",
      description: "Configure wrangler.toml to bind with Workers AI models and export environmental vars.",
      command: `# Create your wrangler.toml manually or run:
touch wrangler.toml

# Open 'wrangler.toml' and paste the configuration from our Code Hub tab.`,
      note: "Always verify compatibility_date is active (e.g., 2024-03-01) to unlock latest stable V8 heap optimization algorithms."
    },
    {
      id: 3,
      title: "Create Endpoint Source File",
      description: "Write your index.ts entrypoint, copying the production-tested transpiled bundle.",
      command: `# Create standard entry script
touch src/index.ts

# Copy-paste the 'index.ts' source code block from our Code Hub tab directly into src/index.ts.`,
      note: "Do not import heavy external NPM dependencies inside your Worker file. The direct standard fetch buffers perform the conversion without additional Node packages."
    },
    {
      id: 4,
      title: "Bind Production Secrets",
      description: "Upload your cryptographically safe Client token securely using high-security Worker variables.",
      command: `# Login to your Cloudflare account from CLI
npx wrangler login

# Store your safe Bearer authentication key
npx wrangler secret put API_KEY

# Prompt will ask for value: enter your custom secret (e.g. sk_prod_cf_...)`,
      note: "Avoid storing live production secrets inside wrangler.toml files as they risk exposure in public git systems."
    },
    {
      id: 5,
      title: "Compile & Deploy Edge Worker",
      description: "Bundle and deploy your direct Gateway to Cloudflare's global edge nodes globally in <3 seconds.",
      command: `# Trigger hot live deployment compilation
npx wrangler deploy

# Output will yield your live production link:
# https://openai-image-gateway.<subdomain>.workers.dev`,
      note: "Your live gateway is now ready! Test generating images by using our Gateway Testing console on the Playground tab."
    }
  ];

  const currentStep = steps[step - 1];

  return (
    <div className="space-y-6" id="deploy-instructions">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <ListTodo className="h-5 w-5 text-orange-500" />
            Deployment Wizard
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Follow the direct 5-step blueprint to initialize, secure, bind, and host your Cloudflare edge node.
          </p>
        </div>

        {/* Progress header counter */}
        <div className="flex items-center gap-2">
          {steps.map((s) => (
            <div
              key={s.id}
              onClick={() => setStep(s.id)}
              className={`h-2.5 rounded-full cursor-pointer transition-all ${
                s.id === step
                  ? "w-8 bg-orange-500"
                  : s.id < step
                  ? "w-2.5 bg-zinc-700"
                  : "w-2.5 bg-zinc-800"
              }`}
              title={`Step ${s.id}: ${s.title}`}
            />
          ))}
        </div>
      </div>

      {/* Slide body card */}
      <div className="border border-[#1E1E24] bg-[#121214] rounded-xl shadow-md p-6 space-y-5">
        <div className="flex justify-between items-start border-b border-zinc-800/80 pb-4">
          <div>
            <span className="text-[10px] font-bold font-mono tracking-wider text-orange-400 uppercase bg-orange-950/40 border border-orange-900/30 px-2.5 py-0.5 rounded">
              Step {currentStep.id} of 5
            </span>
            <h3 className="text-base font-bold text-white mt-1.5">{currentStep.title}</h3>
            <p className="text-sm text-zinc-400 mt-0.5">{currentStep.description}</p>
          </div>
        </div>

        {/* Command line preview */}
        <div className="bg-[#0A0A0B] border border-zinc-800/80 rounded-lg p-4 font-mono text-xs text-orange-300 space-y-1 overflow-x-auto relative group">
          <span className="absolute top-2 right-2 text-[9px] font-mono tracking-widest text-zinc-600 uppercase select-none flex items-center gap-1">
            <Terminal className="h-3 w-3 text-zinc-650" /> BASH
          </span>
          <pre className="whitespace-pre leading-relaxed">{currentStep.command}</pre>
        </div>

        {/* Informative Note */}
        <div className="bg-zinc-950/40 border border-[#1E1E24] rounded-lg p-3.5 flex gap-2.5">
          <ShieldAlert className="h-4.5 w-4.5 text-zinc-500 shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-400 leading-normal">
            <strong className="text-zinc-200">Key takeaway:</strong> {currentStep.note}
          </p>
        </div>

        {/* Controls footer */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={() => setStep((p) => Math.max(1, p - 1))}
            disabled={step === 1}
            className="border border-[#1E1E24] text-zinc-300 bg-[#1C1C21] hover:bg-zinc-800 hover:text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          <button
            onClick={() => setStep((p) => Math.min(5, p + 1))}
            disabled={step === 5}
            className="bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-black px-4 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-[0_0_15px_rgba(243,128,32,0.15)]"
          >
            Next Step <ArrowRight className="h-4 w-4 text-black" />
          </button>
        </div>
      </div>
    </div>
  );
}
