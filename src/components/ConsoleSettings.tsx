/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Key, 
  RefreshCw, 
  Lock, 
  User, 
  LogOut, 
  ShieldCheck, 
  AlertCircle, 
  Trash2, 
  Activity, 
  Copy, 
  Check, 
  Database, 
  Unlock,
  Terminal,
  Server,
  Zap
} from "lucide-react";
import { isFirebaseConfigured, auth, db, GoogleAuthProvider, signInWithPopup, signOut } from "../lib/firebase";
import { doc, getDoc, setDoc, collection, query, where, orderBy, limit, getDocs, deleteDoc } from "firebase/firestore";

interface ConsoleSettingsProps {
  user: any;
  onUserChange: (user: any) => void;
  userSetting: any;
  onSettingChange: (setting: any) => void;
  logs: any[];
  onRefreshLogs: () => void;
  onClearLogs: () => void;
}

export function ConsoleSettings({
  user,
  onUserChange,
  userSetting,
  onSettingChange,
  logs,
  onRefreshLogs,
  onClearLogs
}: ConsoleSettingsProps) {
  const [activeSubTab, setActiveSubTab] = useState<"keys" | "logs">("keys");
  const [cloudflareAccountId, setCloudflareAccountId] = useState(userSetting.cloudflareAccountId || "");
  const [cloudflareApiToken, setCloudflareApiToken] = useState(userSetting.cloudflareApiToken || "");
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  // Sync settings whenever they load from parent
  useEffect(() => {
    setCloudflareAccountId(userSetting.cloudflareAccountId || "");
    setCloudflareApiToken(userSetting.cloudflareApiToken || "");
  }, [userSetting]);

  // Auth logins
  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured || !auth) {
      alert("Firebase is not configured yet. Using Sandbox Developer Mode automatically.");
      handleSandboxBypass();
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      onUserChange(result.user);
    } catch (err: any) {
      console.error("Auth Error:", err);
    }
  };

  const handleSandboxBypass = () => {
    const mockUser = {
      uid: "sandbox-demo-user",
      displayName: "Sandbox Architect",
      email: "developer@sandbox.local",
      photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    };
    localStorage.setItem("sandbox_dev_user", JSON.stringify(mockUser));
    onUserChange(mockUser);
  };

  const handleLogOut = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem("sandbox_dev_user");
    onUserChange(null);
  };

  const handleRegenerateKey = () => {
    const randomKey = "sk-gw-" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const updated = {
      ...userSetting,
      apiKey: randomKey
    };
    onSettingChange(updated);
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1500);
  };

  const handleSaveCloudflare = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const updated = {
      ...userSetting,
      cloudflareAccountId,
      cloudflareApiToken
    };
    await onSettingChange(updated);
    setIsSaving(false);
  };

  // Auth Gate Interface
  if (!user) {
    return (
      <div id="auth-gate" className="bg-[#121214] border border-[#1E1E24] rounded-2xl p-8 max-w-lg mx-auto text-center shadow-xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-400" />
        
        <div className="mx-auto h-12 w-12 rounded-full bg-orange-950/40 border border-orange-500/30 flex items-center justify-center">
          <Lock className="h-6 w-6 text-orange-400" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-black text-white tracking-tight">Access Authorization Required</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            The image generation controller console requires safe authentication to prevent unauthorized client access and secure cloud key storage limits.
          </p>
        </div>

        {/* Warning Banner in case Firebase is not connected yet */}
        {!isFirebaseConfigured && (
          <div className="bg-amber-950/20 border border-amber-900/30 rounded-xl p-4 text-left flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-300">Firebase Operations Suspended</h4>
              <p className="text-[10px] text-zinc-400 leading-normal">
                No active Cloud Database config detected. The live database will activate once you run the <code className="text-orange-300 font-mono font-bold">provision</code> workflow. You can bypass authentication using our sandbox mode safely now.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 pt-2">
          {isFirebaseConfigured ? (
            <button
              onClick={handleGoogleSignIn}
              className="bg-white text-black hover:bg-zinc-150 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm font-sans"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.68 14.9 1 12 1 7.24 1 3.2 3.74 1.25 7.75l3.78 2.93c.92-2.77 3.51-4.64 6.97-4.64z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.46c-.28 1.48-1.12 2.74-2.38 3.58l3.69 2.86c2.16-1.99 3.42-4.92 3.42-8.54z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.03 10.68c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.25 4.15C.45 5.75 0 7.53 0 9.38s.45 3.63 1.25 5.23l3.78-2.93z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.08 7.96-2.92l-3.69-2.86c-1.03.69-2.34 1.1-4.27 1.1-3.46 0-6.05-1.87-6.97-4.64L1.25 16.6C3.2 20.61 7.24 23 12 23z"
                />
              </svg>
              Sign In with Google ID
            </button>
          ) : (
            <button
              onClick={handleGoogleSignIn}
              disabled
              className="bg-zinc-800 text-zinc-500 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-not-allowed"
            >
              Sign In Disabled (No Config)
            </button>
          )}

          <button
            onClick={handleSandboxBypass}
            className="border border-[#1E1E24] hover:bg-zinc-900 text-zinc-300 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer font-sans"
          >
            <Unlock className="h-4 w-4 text-orange-400" />
            Enter Sandbox Local bypass Mode
          </button>
        </div>
      </div>
    );
  }

  // Loaded Console Panel View
  return (
    <div className="bg-[#121214] border border-[#1E1E24] rounded-2xl shadow-xl overflow-hidden">
      
      {/* Console Section Header */}
      <div className="p-6 border-b border-zinc-800/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-[#121214] to-[#161619]">
        <div className="flex items-center gap-3">
          <img 
            src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"} 
            alt={user.displayName}
            className="h-10 w-10 rounded-full border border-[#1E1E24] object-cover"
            referrerPolicy="no-referrer"
          />
          <div>
            <h3 className="text-sm font-black text-white">{user.displayName}</h3>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mt-0.5">
              Role: Developer Console Admin • {user.email}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex bg-[#1C1C21] border border-zinc-800 p-0.5 rounded-lg text-xs w-full md:w-auto">
            <button
              onClick={() => setActiveSubTab("keys")}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 w-1/2 md:w-auto justify-center ${
                activeSubTab === "keys" ? "bg-orange-500 text-black font-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Key className="h-3.5 w-3.5" /> API Keys & Setup
            </button>
            <button
              onClick={() => {
                setActiveSubTab("logs");
                onRefreshLogs();
              }}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 w-1/2 md:w-auto justify-center ${
                activeSubTab === "logs" ? "bg-orange-500 text-black font-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Activity className="h-3.5 w-3.5" /> Debug logs
            </button>
          </div>

          <button
            onClick={handleLogOut}
            className="border border-[#1E1E24] hover:bg-zinc-900 hover:text-white p-2 rounded-lg text-zinc-400 transition-colors cursor-pointer"
            title="Log Out Console"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Console Panels */}
      <div className="p-6">
        
        {/* PANEL A: KEYS AND CLOUDFLARE CONFIGURATION */}
        {activeSubTab === "keys" && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Box 1: Custom Managed Gateway Bearer API Key */}
              <div className="space-y-4 bg-black/25 border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/[0.02] rounded-full blur-xl pointer-events-none" />
                
                <div className="flex items-center gap-2 border-b border-zinc-800/40 pb-3">
                  <Key className="h-4 w-4 text-orange-400" />
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Your Managed Client API Key</h4>
                </div>
                
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Use this constant bearer key inside standard client libraries (e.g. OpenAI SDK) to authenticate with the API Proxy. Keep this secret!
                </p>

                <div className="flex items-center gap-1.5 bg-[#0A0A0B] border border-zinc-805 rounded-lg p-1.5">
                  <input
                    type="password"
                    value={userSetting.apiKey || ""}
                    disabled
                    className="bg-transparent text-xs font-mono text-orange-300 w-full px-2.5 outline-none select-all"
                  />
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleCopyKey(userSetting.apiKey || "")}
                      className="bg-[#121214] border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded transition-all cursor-pointer"
                      title="Copy Key"
                    >
                      {copiedKey ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      onClick={handleRegenerateKey}
                      className="bg-[#121214] border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 p-1.5 rounded transition-all cursor-pointer"
                      title="Regenerate Key"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="bg-orange-950/20 border border-orange-900/30 rounded-lg p-3 flex items-start gap-2.5">
                  <Terminal className="h-4 w-4 text-orange-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-zinc-300 block">Curl Authorization Test Syntax:</span>
                    <pre className="text-[9px] font-mono text-orange-200 overflow-x-auto whitespace-pre p-1.5 bg-black/40 rounded mt-1.5">
{`curl http://localhost:3000/api/v1/images/generations \\
  -H "Authorization: Bearer ${userSetting.apiKey || "sk-your-key-here"}" \\
  -H "Content-Type: application/json" \\
  -d '{"prompt": "retro tech, synthwave", "model": "flux"}'`}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Box 2: Cloudflare Workers AI Integrations Configuration */}
              <div className="space-y-4 bg-black/25 border border-zinc-800/80 rounded-xl p-5">
                <div className="flex items-center gap-2 border-b border-zinc-800/40 pb-3">
                  <Database className="h-4 w-4 text-orange-400" />
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Cloudflare Edge SDK Credentials</h4>
                </div>
                
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Configure your Cloudflare Account variables so the unified Node server can query real Workers AI models when using your API Key.
                </p>

                <form onSubmit={handleSaveCloudflare} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">Cloudflare Account ID</label>
                    <input
                      type="text"
                      value={cloudflareAccountId}
                      onChange={(e) => setCloudflareAccountId(e.target.value)}
                      placeholder="e.g. 562aef...19fd80"
                      className="w-full bg-[#0A0A0B] border border-[#1E1E24] rounded-lg px-3 py-2 text-xs font-mono text-zinc-200 outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">Cloudflare Workers AI API Token</label>
                    <input
                      type="password"
                      value={cloudflareApiToken}
                      onChange={(e) => setCloudflareApiToken(e.target.value)}
                      placeholder="e.g. lZ_mD5x...uQ9vXz7"
                      className="w-full bg-[#0A0A0B] border border-[#1E1E24] rounded-lg px-3 py-2 text-xs font-mono text-zinc-200 outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full bg-orange-500 hover:bg-orange-600 font-bold text-black text-xs py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer font-sans"
                  >
                    {isSaving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                    Save Secure Encryption Keys
                  </button>
                </form>
              </div>

            </div>

            {/* Bottom Row Information */}
            <div className="border border-zinc-800 bg-[#161619] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-zinc-200">
                  <Server className="h-4 w-4 text-orange-400" />
                  <h5 className="text-[11px] font-bold">API Routing Target</h5>
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Our live dashboard hosts a complete OpenAI reverse proxy endpoint on your active domain at <code className="text-orange-300">/api/v1/images/generations</code>.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-zinc-200">
                  <Zap className="h-4 w-4 text-orange-400" />
                  <h5 className="text-[11px] font-bold">Automatic Fallbacks</h5>
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  If Cloudflare keys are blank, the API intelligently leverages local memory sandboxing so you can continue prototyping.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-zinc-200">
                  <Terminal className="h-4 w-4 text-orange-400" />
                  <h5 className="text-[11px] font-bold">Live Request Logging</h5>
                </div>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Every request executing with your custom Key registers telemetry straight to Firestore for direct performance audit and analytics tracking.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* PANEL B: DEBUGGING LAUNCH TRANSACTION TELEMETRY */}
        {activeSubTab === "logs" && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-orange-400" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Unified Log Stream Analytics</h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onRefreshLogs}
                  className="bg-zinc-900 border border-zinc-800 hover:text-white p-1.5 rounded text-zinc-400 text-xs flex items-center gap-1 cursor-pointer transition-all font-mono"
                  title="Force Refresh log list"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
                <button
                  onClick={onClearLogs}
                  className="bg-zinc-900 border border-zinc-800 hover:text-red-400 p-1.5 rounded text-zinc-400 text-xs flex items-center gap-1 cursor-pointer transition-all font-mono"
                  title="Purge logs"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear Logs
                </button>
              </div>
            </div>

            {/* Logs Table representation */}
            {logs.length === 0 ? (
              <div className="border border-dashed border-zinc-800 rounded-xl p-12 text-center text-zinc-500 text-xs font-mono space-y-2">
                <Activity className="h-8 w-8 text-zinc-650 mx-auto animate-pulse" />
                <p>No transactions registered yet. Fire generate requests using the Sandbox API Console or cURL client.</p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-zinc-850 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-black/40 text-zinc-400 font-mono text-[10px] uppercase border-b border-zinc-800">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Prompt</th>
                      <th className="py-3 px-4">Model Destination</th>
                      <th className="py-3 px-4">Resolution</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Latency</th>
                      <th className="py-3 px-4">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log: any, idx: number) => {
                      const isSuccess = log.status === 200 || log.status === 201;
                      return (
                        <tr 
                          key={log.id || idx}
                          onClick={() => setSelectedLog(log)}
                          className="border-b border-zinc-900 hover:bg-[#1A1A1F]/45 transition-colors cursor-pointer"
                        >
                          <td className="py-2.5 px-4 font-mono text-[#A1A1AA]">{new Date(log.timestamp).toLocaleTimeString()}</td>
                          <td className="py-2.5 px-4 font-normal truncate max-w-xs text-white" title={log.prompt}>{log.prompt}</td>
                          <td className="py-2.5 px-4 font-mono text-orange-300 text-[10px]">{log.model.split("/").pop()}</td>
                          <td className="py-2.5 px-4 font-mono text-[#71717A]">{log.size || "512x512"}</td>
                          <td className="py-2.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              isSuccess ? "bg-emerald-950/40 border border-emerald-900/30 text-emerald-400" : "bg-rose-950/40 border border-rose-900/30 text-rose-400"
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-zinc-350">{log.durationMs || 500}ms</td>
                          <td className="py-3 px-4 font-mono text-[9px] uppercase tracking-wider text-orange-400">{log.source || "api"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Selected Modal Detail telemetry view */}
            {selectedLog && (
              <div className="border border-zinc-800 bg-[#0F0F11] rounded-xl p-5 space-y-4 animate-scaleUp">
                <div className="flex justify-between items-center border-b border-zinc-800/40 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <Terminal className="h-4 w-4 text-orange-400" />
                    <span className="text-xs font-mono font-bold text-white uppercase tracking-widest">Transaction Payload Detail</span>
                  </div>
                  <button 
                    onClick={() => setSelectedLog(null)}
                    className="text-zinc-500 hover:text-white font-bold text-xs"
                  >
                    ✕ Close
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] font-mono">
                  <div className="space-y-2 text-zinc-400">
                    <div>
                      <span className="text-[#71717A] text-[9px] uppercase">Transaction Timestamp</span>
                      <p className="text-zinc-200 mt-0.5">{new Date(selectedLog.timestamp).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-[#71717A] text-[9px] uppercase">Target Prompt String</span>
                      <p className="text-zinc-200 mt-0.5 whitespace-pre-wrap">{selectedLog.prompt}</p>
                    </div>
                    <div>
                      <span className="text-[#71717A] text-[9px] uppercase">Routing Output Model</span>
                      <p className="text-orange-300 mt-0.5">{selectedLog.model}</p>
                    </div>
                  </div>

                  <div className="space-y-3.5 bg-black/40 border border-zinc-850 p-4 rounded-lg">
                    {selectedLog.errorMessage ? (
                      <div className="space-y-1.5">
                        <span className="text-[#EF4444] text-[9px] uppercase font-bold flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" /> Error Stream Caught:
                        </span>
                        <div className="bg-rose-950/20 border border-rose-900/30 rounded p-2 text-red-300 text-[10px] break-words">
                          {selectedLog.errorMessage}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1 text-center">
                        <span className="text-zinc-500 text-[9px] uppercase block mb-1">Generated Output Capture Preview</span>
                        <div className="mx-auto border border-zinc-800 rounded-lg overflow-hidden max-w-[200px] bg-zinc-950 flex items-center justify-center aspect-square">
                          {selectedLog.imagePreview ? (
                            <img 
                              src={selectedLog.imagePreview.startsWith("data:") ? selectedLog.imagePreview : `data:image/png;base64,${selectedLog.imagePreview}`} 
                              alt="Generated Preview" 
                              className="object-cover w-full h-full"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="text-[10px] text-zinc-650 p-3">Base64 content too large to preview directly in list</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
