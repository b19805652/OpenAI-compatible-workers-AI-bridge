/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Terminal, 
  Layers, 
  Unlock, 
  Calculator, 
  Settings, 
  Check, 
  Copy, 
  Cpu, 
  Hammer, 
  Award,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Key,
  Database,
  Activity,
  AlertCircle,
  RefreshCw
} from "lucide-react";

import { RepositoryAnalysis } from "./components/RepositoryAnalysis";
import { ArchitectureViewer } from "./components/ArchitectureViewer";
import { CodeDisplay } from "./components/CodeDisplay";
import { RequestEstimator } from "./components/RequestEstimator";
import { ModelCatalog } from "./components/ModelCatalog";
import { BoilerplateGenerator } from "./components/BoilerplateGenerator";
import { DeployInstructions } from "./components/DeployInstructions";
import { RateLimitRules } from "./components/RateLimitRules";
import { PlaygroundConsole } from "./components/PlaygroundConsole";
import { ConsoleSettings } from "./components/ConsoleSettings";

import { isFirebaseConfigured, auth, db } from "./lib/firebase";
import { doc, getDoc, setDoc, collection, query, where, orderBy, limit, getDocs, deleteDoc, writeBatch } from "firebase/firestore";

type TabId = "playground" | "code" | "architecture" | "estimator" | "handbook";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("playground");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [activeHandbookChapter, setActiveHandbookChapter] = useState<string>("summary");

  const [copiedChapter, setCopiedChapter] = useState(false);

  // Auth and user settings state managers
  const [user, setUser] = useState<any | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [userSetting, setUserSetting] = useState<any>({
    apiKey: "",
    cloudflareAccountId: "",
    cloudflareApiToken: ""
  });
  const [logs, setLogs] = useState<any[]>([]);

  // Monitor Firebase Authentication and session fallback
  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = auth.onAuthStateChanged((firebaseUser: any) => {
        if (firebaseUser) {
          setUser(firebaseUser);
          fetchUserSettings(firebaseUser.uid);
          fetchLogs(firebaseUser.uid);
        } else {
          setUser(null);
          // Check for local sandbox fallback session configuration
          const cachedSandboxUser = localStorage.getItem("sandbox_dev_user");
          if (cachedSandboxUser) {
            try {
              const u = JSON.parse(cachedSandboxUser);
              setUser(u);
              fetchUserSettings(u.uid);
              fetchLogs(u.uid);
            } catch {}
          }
        }
        setLoadingAuth(false);
      });
      return unsubscribe;
    } else {
      const cachedSandboxUser = localStorage.getItem("sandbox_dev_user");
      if (cachedSandboxUser) {
        try {
          const u = JSON.parse(cachedSandboxUser);
          setUser(u);
          fetchUserSettings(u.uid);
          fetchLogs(u.uid);
        } catch {}
      }
      setLoadingAuth(false);
    }
  }, []);

  const fetchUserSettings = async (uid: string) => {
    if (isFirebaseConfigured && db) {
      try {
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserSetting(data);
          setApiKey(data.apiKey || "");
        } else {
          const defaultSetting = {
            userId: uid,
            apiKey: "sk-gw-" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
            cloudflareAccountId: "",
            cloudflareApiToken: "",
            createdAt: new Date().toISOString()
          };
          await setDoc(docRef, defaultSetting);
          setUserSetting(defaultSetting);
          setApiKey(defaultSetting.apiKey);
        }
      } catch (err) {
        console.error("Firestore user configurations load error:", err);
      }
    } else {
      // Sandbox configurations local mirror values
      const cached = localStorage.getItem("sandbox_user_settings");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setUserSetting(parsed);
          setApiKey(parsed.apiKey || "");
          return;
        } catch {}
      }

      const freshSandbox = {
        userId: uid,
        apiKey: "sk-default-mock-key-for-gateways",
        cloudflareAccountId: "",
        cloudflareApiToken: "",
        createdAt: new Date().toISOString()
      };
      setUserSetting(freshSandbox);
      setApiKey(freshSandbox.apiKey);
      localStorage.setItem("sandbox_user_settings", JSON.stringify(freshSandbox));
    }
  };

  const fetchLogs = async (uid: string) => {
    if (isFirebaseConfigured && db) {
      try {
        const logsRef = collection(db, "logs");
        const q = query(
          logsRef, 
          where("userId", "==", uid), 
          orderBy("timestamp", "desc"), 
          limit(35)
        );
        const snap = await getDocs(q);
        const matches = snap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setLogs(matches);
      } catch (err) {
        console.error("Firestore transaction logs load error:", err);
      }
    } else {
      // Fetch telemetry details from backend memory log table
      try {
        const targetKey = userSetting.apiKey || "sk-default-mock-key-for-gateways";
        const res = await fetch(`/api/admin/logs?apiKey=${targetKey}`);
        if (res.ok) {
          const payload = await res.json();
          setLogs(payload.logs || []);
        }
      } catch (err) {
        console.warn("Failed to contact memory node debug log telemetry:", err);
      }
    }
  };

  const handleUpdateSetting = async (updated: any) => {
    if (isFirebaseConfigured && db && user) {
      try {
        const docRef = doc(db, "users", user.uid);
        await setDoc(docRef, {
          ...updated,
          userId: user.uid,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        setUserSetting(updated);
        setApiKey(updated.apiKey);
      } catch (err) {
        console.error("Failed to commit settings update to Firestore:", err);
      }
    } else {
      setUserSetting(updated);
      setApiKey(updated.apiKey);
      localStorage.setItem("sandbox_user_settings", JSON.stringify(updated));
    }
  };

  const handleRefreshTelemetry = () => {
    if (user) {
      fetchLogs(user.uid);
    }
  };

  const handleClearTelemetryStore = async () => {
    if (!user) return;

    if (isFirebaseConfigured && db) {
      try {
        // Query current documents
        const logsRef = collection(db, "logs");
        const q = query(logsRef, where("userId", "==", user.uid));
        const snap = await getDocs(q);
        
        const batch = writeBatch(db);
        snap.docs.forEach((doc) => {
          batch.delete(doc.ref);
        });
        await batch.commit();
        setLogs([]);
      } catch (err) {
        console.error("Firestore log purge execution failed:", err);
      }
    } else {
      setLogs([]);
    }
  };

  const handleStateChange = (url: string, key: string) => {
    setEndpointUrl(url);
    setApiKey(key);
  };

  const getHandbookContent = (chapter: string) => {
    switch (chapter) {
      case "summary":
        return {
          title: "Executive Summary",
          subtitle: "Architecting zero-cost OpenAI Bridges at Cloudflare's core edge nodes.",
          content: `### High-Performance Image Generation Gateways

This architecture blueprint enables developers to run an image generation gateway utilizing **Workers AI** models on the Cloudflare Workers **Free Plan** (100,000 requests/day).

Existing client SDK applications (including official OpenAI Python/Node packages or community wrappers) can communicate with this gateway by modifying exactly two parameters: the **Base URL** representing your Worker edge node, and the **API Authorization Bearer Key** (secured inside Worker credentials).

#### Key Performance Metrics
* **Request consumption**: Exactly **1 request** per successful asset generation. No intermediate jumps, proxies, or translation loops.
* **Worker Execution Latency**: Real-time prompt validation and verification in **<3ms CPU runtime**, keeping execution safety margins well inside Cloudflare's limits.
* **API Standardization**: Serves standard **OpenAI JSON output format**. Translates binary array buffer data streams straight into clean base64 values in-flight.
* **Zero-Cost Security**: Shields against brute-force attempts and denial-of-service overages via free custom WAF filters, tracking IP and Authorization headers concurrently.`
        };

      case "compatibility":
        return {
          title: "OpenAI Compatibility Design",
          subtitle: "Mapping standard parameters and payloads to Workers AI bindings dynamically.",
          content: `### Standardized Integration Specs

Existing packages like the \`openai\` npm module expect a unified structure. The gateway maps standard POST payloads seamlessly:

#### 1. Endpoint Route Location
* Clients issue standard POST transfers targeting: \`/v1/images/generations\`
* Gateways reject non-POST matching queries with a proper **404 Invalid Request Payload** response to prevent request drift.

#### 2. Request Parameters Translation
* **\`prompt\`**: Handled directly. Sent to Workers AI models.
* **\`model\`**: Automatically normalization matches \`flux\`, \`sdxl-lightning\`, \`sd-xl\`, or raw identifiers like \`@cf/bytedance/stable-diffusion-xl-lightning\`.
* **\`size\`**: Normalization maps (e.g. \`512x512\` is transformed to \`{ width: 512, height: 512 }\` parameters) and feeds directly to bindings.
* **\`response_format\`**: Exclusively targets \`b64_json\`. The Free tier of Workers does not support permanent object storage, so image stream buffers are transcoded into base64 blocks instantly.

#### 3. Output Response JSON Object
The Worker outputs a 200 OK response structuring:
\`\`\`json
{
  "created": 1589478332,
  "data": [
    {
      "b64_json": "iVBORw0KGgoAAAANSUhEUgAAAAEAAA...",
      "revised_prompt": "Prompt text matching input parameters"
    }
  ]
}
\`\`\`
Any core failures or authorization errors are encapsulated in a standard OpenAI \`{"error": {"message": ..., "type": ...}}\` object so client packages capture catch blocks correctly.`
        };

      case "optimization":
        return {
          title: "Request Optimization Strategies",
          subtitle: "How to safely stay under the 100,000 requests per day limit.",
          content: `### Keeping Edge Costs at Exact Zero

The Cloudflare Workers free plan provides a generous quota of **100,000 requests per day**. To run the service robustly without crossing cost tiers, our gateway implements several specific optimizers:

#### 1. No Proxy Chains or Multi-Hops
Our blueprint runs a compiled **single-pass** design. Every validation, payload parameter check, binding dispatch, stream capture, and base64 parsing cycle takes place inside a single Worker thread. This limits billing transactions to exactly 1 request per generation.

#### 2. CORS Preflight Caching (Crucial)
For browser-based integrations, clients trigger an initial HTTP \`OPTIONS\` (preflight check) block before executing the POST payload. This counts as an additional request!
Our gateway responds to preflight matching with robust caching directives:
\`\`\`http
Access-Control-Max-Age: 86400
\`\`\`
This instructs browser clients to cache preflight confirmations for up to 24 hours, avoiding request duplication.

#### 3. Offloading Prompt Refinement
Some developers integrate text models inside Workers to pre-translate or enhance prompt quality before image generation. This triples request consumption (WAF + Llama request + Stable Diffusion request). Instead, direct clients to execute translations before sending prompts to the gateway to preserve limits.`
        };

      case "checklist":
        return {
          title: "Developer Testing Checklist",
          subtitle: "Validating edge node functionality and securing gateway boundaries.",
          content: `### Pre-launch Implementation Validation

Follow this 8-point inspection checklist to ensure your deployed image gateway is fully secured and working correctly:

* **[ ] CORS Validation Check**: Execute an \`OPTIONS\` request targeting \`/v1/images/generations\` and verify presence of \`Access-Control-Allow-Origin: *\` headers.
* **[ ] Token Boundary Test**: Attempt to POST a payload without headers, or using an invalid token. Ensure response code is exactly \`401 Unauthorized\`.
* **[ ] Path Filtering Check**: Attempt to execute a GET request on \`/v1/images/generations\` or access other routes. Ensure response code is \`404 Not Found\` to prevent requests from bleeding.
* **[ ] Parameter Default Testing**: Fire a payload omitting size parameters. Verify gateway proceeds to generate standard \`512x512\` fallback resolution.
* **[ ] Base64 Output Assessment**: Copy the returned \`b64_json\` data element, paste it into an online base64 decoder, and verify that the image outputs correctly.
* **[ ] CPU Durations Evaluation**: Check Cloudflare Worker Metrics logs to confirm model dispatch CPU runtimes remain below **3 milliseconds** (leaving a huge buffer).
* **[ ] Rate Limit Activation**: Faux-stress test the gateway above limits. Check that WAF rules properly return a \`429 Rate Limit Exceeded\` response.
* **[ ] SDK Connectivity Check**: Configure a simple Python/Node script using the official OpenAI client SDK, pointing \`baseURL\` to your worker, and test the generation.`
        };

      default:
        return { title: "", subtitle: "", content: "" };
    }
  };

  const currentHandbook = getHandbookContent(activeHandbookChapter);

  const handleCopyChapter = () => {
    navigator.clipboard.writeText(currentHandbook.content);
    setCopiedChapter(true);
    setTimeout(() => setCopiedChapter(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-300 font-sans selection:bg-orange-500 selection:text-white pb-16">
      
      {/* Upper Brand Info Notification */}
      <div className="bg-[#121214] text-zinc-400 py-2.5 px-4 text-center text-xs font-mono font-medium flex items-center justify-center gap-1.5 border-b border-zinc-800/80">
        <Sparkles className="h-4 w-4 text-orange-500 animate-pulse" />
        <span className="text-zinc-100 font-bold">Cloudflare Free Tier Compliant Gateways</span>
        <span className="text-zinc-650">|</span>
        <span className="text-orange-400 font-semibold">Exposes Secured Authorization Middleware</span>
      </div>

      {/* Main Structural Layout Content container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8">
        
        {/* Dynamic header Banner */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#121214] to-[#0D0D0F] border border-[#1E1E24] rounded-2xl p-6 shadow-xl relative overflow-hidden">
          {/* Subtle design element: elegant soft amber background glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-b from-orange-500/5 to-transparent blur-3xl pointer-events-none rounded-full" />
          
          <div className="space-y-1 relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-black bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 px-2.5 py-1 rounded-md text-[10px] font-mono font-black tracking-wider flex items-center gap-1 select-none shadow-[0_0_15px_rgba(243,128,32,0.15)]">
                <Cpu className="h-3.5 w-3.5 text-black" /> CLOUDFLARE
              </span>
              <span className="text-xs text-zinc-500 font-mono font-bold tracking-widest">IMAGE GATEWAY</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white mt-2">
              OpenAI Compatible Workers AI Bridge
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed max-w-2xl">
              Design, test, and deploy ultra-low overhead REST bridges that translate OpenAI SDK image generation transfers straight to Cloudflare's edge-hosted image model catalog.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1.5 pt-2 md:pt-0 relative z-10">
            <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-orange-400 bg-orange-950/40 border border-orange-900/30 px-2.5 py-0.5 rounded">
              SECURE AUTHENTICATED
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-xs font-semibold text-zinc-350 leading-none">Console Control Central</span>
            </div>
          </div>
        </header>

        {/* Global Navigation Selectors */}
        <nav className="flex flex-wrap gap-1.5 border-b border-zinc-800/80 pb-1">
          {(["playground", "code", "architecture", "estimator", "handbook"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-t-lg text-xs font-bold transition-all relative cursor-pointer ${
                activeTab === tab
                  ? "text-orange-400 border-b-2 border-orange-500 bg-[#121214] font-black"
                  : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900/35"
              }`}
            >
              {tab === "playground" && "🎯 Console & Playground"}
              {tab === "code" && "📁 Workers Code Hub"}
              {tab === "architecture" && "⚡ Design & Security"}
              {tab === "estimator" && "📊 Traffic Estimator"}
              {tab === "handbook" && "📖 Architect Handbook"}
            </button>
          ))}
        </nav>

        {/* Selected Tab content boxes */}
        <main className="bg-transparent">
          
          {/* TAB 1: CONSOLE & PLAYGROUND FOR PRIVATE USERS */}
          {activeTab === "playground" && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* Mandatory Auth Gate & Key Console Management Board */}
              {loadingAuth ? (
                <div className="bg-[#121214] border border-[#1E1E24] rounded-2xl p-12 text-center text-xs font-mono text-zinc-500 space-y-2.5">
                  <RefreshCw className="h-5 w-5 animate-spin mx-auto text-orange-500" />
                  <p>Resolving developer authentication states...</p>
                </div>
              ) : (
                <ConsoleSettings 
                  user={user} 
                  onUserChange={(newUser) => {
                    setUser(newUser);
                    if (newUser) {
                      fetchUserSettings(newUser.uid);
                      fetchLogs(newUser.uid);
                    } else {
                      setUserSetting({ apiKey: "", cloudflareAccountId: "", cloudflareApiToken: "" });
                      setLogs([]);
                    }
                  }} 
                  userSetting={userSetting}
                  onSettingChange={handleUpdateSetting}
                  logs={logs}
                  onRefreshLogs={handleRefreshTelemetry}
                  onClearLogs={handleClearTelemetryStore}
                />
              )}

              {/* Show instructions & playground console strictly only when signed in */}
              {user && (
                <div className="space-y-8 animate-fadeIn">
                  <PlaygroundConsole onStateChange={handleStateChange} />
                  <BoilerplateGenerator endpointUrl={endpointUrl || "http://localhost:3000/api/v1/images/generations"} apiKey={userSetting.apiKey || apiKey} />
                  <DeployInstructions />
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CODE DISPLAY */}
          {activeTab === "code" && (
            <div className="space-y-8 animate-fadeIn">
              <CodeDisplay />
              
              <div className="bg-[#121214] border border-[#1E1E24] rounded-xl p-6 text-zinc-300 grid grid-cols-1 md:grid-cols-2 gap-6 shadow-md">
                <div>
                  <h4 className="text-xs font-bold font-mono text-orange-400 uppercase tracking-widest mb-2">
                    Strict ES Module Execution
                  </h4>
                  <p className="text-xs text-zinc-400 leading-normal">
                    This blueprint utilizes the strict <strong>ES Modules (ESM)</strong> design pattern required by modern Cloudflare Worker architectures. 
                    Unlike old CommonJS entry scripts that read variables globally, ESM strictly exposes bindings (such as <code className="text-orange-300">env.AI</code>) 
                    on the <code className="text-orange-300 font-semibold font-mono">fetch()</code> event wrapper loop, eliminating stale state leaks.
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-orange-400 uppercase tracking-widest mb-2">
                    Base64 Memory Management
                  </h4>
                  <p className="text-xs text-zinc-400 leading-normal">
                    Converting heavy image files from binary responses to string formats inside Workers can exceed V8 memory allocations if handled with simple recursion loops. 
                    Our blueprint's transcoder employs a chunk-based ASCII compiler to process image data safely within lightweight system limitations.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEMS ARCHITECTURE */}
          {activeTab === "architecture" && (
            <div className="space-y-8 animate-fadeIn">
              <RepositoryAnalysis />
              <ArchitectureViewer />
              <ModelCatalog />
              <RateLimitRules />
            </div>
          )}

          {/* TAB 4: CALCULATOR ESTIMATION */}
          {activeTab === "estimator" && (
            <div className="animate-fadeIn">
              <RequestEstimator />
            </div>
          )}

          {/* TAB 5: ARCHITECT DOCUMENTATION HANDBOOK */}
          {activeTab === "handbook" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
              {/* Handbook chapter links */}
              <div className="lg:col-span-3 space-y-1">
                <span className="text-[10px] font-black font-mono tracking-widest text-zinc-500 uppercase block mb-3 pl-3">
                  HANDBOOK TOPICS
                </span>
                {([
                  { id: "summary", title: "Executive Summary" },
                  { id: "compatibility", title: "OpenAI Compatibility Mapping" },
                  { id: "optimization", title: "Request Efficiency Tactics" },
                  { id: "checklist", title: "Pre-launch Testing Checklist" }
                ]).map((chap) => (
                  <button
                    key={chap.id}
                    onClick={() => setActiveHandbookChapter(chap.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      activeHandbookChapter === chap.id
                        ? "bg-[#1C1C21] text-orange-400 border border-[#1E1E24] shadow-sm font-bold"
                        : "text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200"
                    }`}
                  >
                    {chap.title}
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-500" />
                  </button>
                ))}
              </div>

              {/* Handbook View screen */}
              <div className="lg:col-span-9 bg-[#121214] border border-[#1E1E24] rounded-2xl p-6 lg:p-8 shadow-md space-y-6">
                <div className="flex justify-between items-start border-b border-zinc-800/80 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{currentHandbook.title}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">{currentHandbook.subtitle}</p>
                  </div>
                  
                  <button
                    onClick={handleCopyChapter}
                    className="border border-[#1E1E24] text-zinc-300 bg-zinc-900/60 hover:bg-zinc-900 hover:text-white px-3 py-1.5 rounded-lg text-[11px] font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedChapter ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Chapter
                      </>
                    )}
                  </button>
                </div>

                <div className="prose prose-invert prose-xs max-w-none text-zinc-300 leading-relaxed space-y-4">
                  {/* Rendering simple markdown parser directly */}
                  {currentHandbook.content.split("\n\n").map((para, pIdx) => {
                    if (para.startsWith("### ")) {
                      return <h4 key={pIdx} className="text-sm font-bold text-white pt-3 border-b border-zinc-800/40 pb-1">{para.replace("### ", "")}</h4>;
                    }
                    if (para.startsWith("#### ")) {
                      return <h5 key={pIdx} className="text-xs font-bold text-orange-400 pt-1.5 uppercase tracking-wider">{para.replace("#### ", "")}</h5>;
                    }
                    if (para.startsWith("* ")) {
                      return (
                        <ul key={pIdx} className="list-disc list-inside space-y-1.5 text-xs text-zinc-350 pl-2">
                          {para.split("\n").map((li, lIdx) => (
                            <li key={lIdx}>{li.replace("* ", "").replace("[ ] ", "☐ ").replace("[x] ", "☑ ")}</li>
                          ))}
                        </ul>
                      );
                    }
                    if (para.startsWith("\`\`\`")) {
                      const codeLines = para.split("\n").filter(line => !line.startsWith("\`\`\`"));
                      return (
                        <pre key={pIdx} className="bg-black/40 border border-zinc-800/60 font-mono text-[10px] text-orange-300 p-4 rounded-lg overflow-x-auto">
                          <code>{codeLines.join("\n")}</code>
                        </pre>
                      );
                    }
                    return <p key={pIdx} className="text-xs text-zinc-400 leading-relaxed font-normal">{para}</p>;
                  })}
                </div>
              </div>
            </div>
          )}

        </main>
        
        {/* Humble, Professional footer element strictly clean */}
        <footer className="text-center pt-8 border-t border-zinc-800/80 text-[10px] font-mono text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>CLOUD EDGE BLUEPRINT • DESIGNED FOR THE CLOUDFLARE FREE TIER</span>
          <span>ESTABLISHED 2026 • ACCESSED UNDER SECURE CERTIFICATIONS</span>
        </footer>

      </div>
    </div>
  );
}
