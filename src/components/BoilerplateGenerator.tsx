/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Code2, Copy, Check } from "lucide-react";

interface BoilerplateProps {
  endpointUrl: string;
  apiKey: string;
}

export function BoilerplateGenerator({ endpointUrl, apiKey }: BoilerplateProps) {
  const [activeLang, setActiveLang] = useState<"curl" | "js" | "py">("curl");
  const [copied, setCopied] = useState(false);

  const cleanUrl = endpointUrl || "https://openai-image-gateway.your-subdomain.workers.dev";
  const cleanKey = apiKey || "sk-cf-workers-api-key-here";

  const getBoilerplate = () => {
    switch (activeLang) {
      case "curl":
        return `curl -X POST "${cleanUrl}/v1/images/generations" \\
  -H "Authorization: Bearer ${cleanKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "A modern clean architectural office workspace, daylight",
    "model": "flux",
    "size": "512x512",
    "response_format": "b64_json"
  }'`;

      case "js":
        return `import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "${cleanUrl}/v1",
  apiKey: "${cleanKey}",
});

async function main() {
  const response = await openai.images.generate({
    model: "flux",
    prompt: "A modern clean architectural office workspace, daylight",
    n: 1,
    size: "512x512",
    response_format: "b64_json"
  });

  const base64Image = response.data[0].b64_json;
  console.log("Generated Image Base64 Data:", base64Image.substring(0, 100) + "...");
}

main().catch(console.error);`;

      case "py":
        return `from openai import OpenAI

client = OpenAI(
    base_url="${cleanUrl}/v1",
    api_key="${cleanKey}"
)

response = client.images.generate(
    model="flux",
    prompt="A modern clean architectural office workspace, daylight",
    n=1,
    size="512x512",
    response_format="b64_json"
)

base64_data = response.data[0].b64_json
print("Generated Image Base64 Data Preview:", base64_data[:100] + "...")`;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getBoilerplate());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="boilerplate">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Code2 className="h-5 w-5 text-orange-500" />
          Interactive Client Blueprints
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Modify the endpoint parameters above. Copy working, production-ready SDK codes for multi-language platforms instantly.
        </p>
      </div>

      <div className="border border-[#1E1E24] rounded-xl overflow-hidden bg-[#121214] shadow-md">
        <div className="bg-[#16161A] border-b border-[#1E1E24] px-4 py-3 flex items-center justify-between">
          <div className="flex gap-2">
            {(["curl", "js", "py"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`px-3 py-1 text-xs font-mono font-medium rounded-md cursor-pointer transition-all ${
                  activeLang === lang
                    ? "bg-[#1C1C21] text-orange-400 shadow-sm border border-[#2E2E36] font-bold"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {lang === "curl" ? "cURL" : lang === "js" ? "JavaScript SDK" : "Python SDK"}
              </button>
            ))}
          </div>
          
          <button
            onClick={handleCopy}
            className="text-zinc-400 hover:text-zinc-100 p-1.5 rounded hover:bg-zinc-850 transition-colors inline-flex items-center gap-1 text-[11px] font-mono cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy Code
              </>
            )}
          </button>
        </div>

        <div className="p-5 font-mono text-xs text-orange-300 bg-black/40 overflow-x-auto max-h-[360px]">
          <pre className="whitespace-pre">{getBoilerplate()}</pre>
        </div>
      </div>
    </div>
  );
}
