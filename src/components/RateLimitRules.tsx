/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ShieldAlert, Copy, Check, Lock, ShieldCheck } from "lucide-react";

export function RateLimitRules() {
  const [maxRequests, setMaxRequests] = useState<number>(60);
  const [copied, setCopied] = useState<boolean>(false);

  // Cloudflare WAF JSON custom rule representation
  const ruleJson = `{
  "description": "Rate limit OpenAI Compatible Image API Gateway to prevent Free Tier depletion",
  "expression": "http.request.uri.path matches \\"^/v1/images/generations$\\"",
  "action": "rate_limit",
  "action_parameters": {
    "response": {
      "status_code": 429,
      "content_type": "application/json",
      "body": "{\\"error\\": {\\"message\\": \\"Too many image generation requests. Please try again later.\\", \\"code\\": \\"rate_limit_exceeded\\"}}"
    },
    "counting_expression": "http.request.uri.path matches \\"^/v1/images/generations$\\"",
    "period": 60,
    "requests_to_origin": ${maxRequests},
    "characteristics": [
      "ip.src",
      "http.header.authorization"
    ]
  }
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(ruleJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="security">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <Lock className="h-5 w-5 text-orange-500" />
          Rate Limiting & Abuse Prevention
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Shield your 100,000 requests free tier using free Cloudflare Edge WAF rules. Configure rules based on sliding thresholds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Controls block */}
        <div className="border border-slate-100 rounded-xl bg-white p-6 shadow-sm space-y-5">
          <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-400">
            Define Edge Thresholds
          </h3>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-700">Requests limit</label>
              <span className="text-xs font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                {maxRequests} requests / minute
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="150"
              step="5"
              value={maxRequests}
              onChange={(e) => setMaxRequests(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>5 (Strict Protection)</span>
              <span>75</span>
              <span>150</span>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-50">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Edge Filtering Guidelines</h4>
            
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-500 leading-normal">
                  <strong>IP Source tracking:</strong> Track requests simultaneously by IP Source and authorization key credentials. This prevents a single compromised client token from depleting workers credits.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-500 leading-normal">
                  <strong>Zero-CPU Rate Limiting:</strong> Deploy rules via Cloudflare's WAF dashboard. It screens and blocks overload traffic directly at edge nodes, incurring exactly 0 CPU execution milliseconds or Worker charges!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* JSON rule display */}
        <div className="border border-slate-100 rounded-xl bg-slate-900 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="bg-slate-950 px-4 py-3 border-b border-white/5 flex justify-between items-center text-white">
            <span className="text-[10px] font-mono tracking-wider font-bold text-slate-400 flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5 text-slate-400" />
              CLOUDFLARE WAF RATE LIMIT RULE (JSON)
            </span>

            <button
              onClick={handleCopy}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/5 transition-colors cursor-pointer text-xs flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy JSON
                </>
              )}
            </button>
          </div>

          <div className="p-4 font-mono text-[10px] text-emerald-400 overflow-x-auto max-h-[300px]">
            <pre className="whitespace-pre">{ruleJson}</pre>
          </div>
        </div>

      </div>
    </div>
  );
}
