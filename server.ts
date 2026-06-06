/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import * as admin from "firebase-admin";
import fbConfig from "./firebase-applet-config.json" assert { type: "json" };

const isProd = process.env.NODE_ENV === "production";
const PORT = 3000;

// Initialize Firebase Admin for Secure server-side Firestore operations
let firestoreDb: any = null;
let isAdminConfigured = false;

if (fbConfig && fbConfig.projectId && fbConfig.projectId !== "") {
  try {
    if (admin.apps.length === 0) {
      admin.initializeApp({
        projectId: fbConfig.projectId,
      });
    }
    firestoreDb = admin.firestore();
    isAdminConfigured = true;
    console.log(`[SERVER] Firebase Admin successfully started for project: ${fbConfig.projectId}`);
  } catch (err) {
    console.warn("[SERVER] Firebase Admin initialization failed, continuing with memory mocks:", err);
  }
}

// Memory fallback store for clients who haven't provisioned Firebase yet
const memoryUsers: Record<string, { userId: string; apiKey: string; cloudflareAccountId?: string; cloudflareApiToken?: string }> = {
  "sk-default-mock-key-for-gateways": {
    userId: "sandbox-demo-user",
    apiKey: "sk-default-mock-key-for-gateways",
    cloudflareAccountId: "",
    cloudflareApiToken: ""
  }
};
const memoryLogs: any[] = [];

async function startServer() {
  const app = express();
  app.use(express.json());

  // Configure CORS
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS, GET");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "production-ready",
      firebase: isAdminConfigured ? "connected" : "memory-fallback",
      port: PORT,
      timestamp: new Date().toISOString()
    });
  });

  // Fetch admin logs for debugging
  app.get("/api/admin/logs", async (req, res) => {
    const { apiKey } = req.query;
    if (!apiKey || typeof apiKey !== "string") {
      return res.status(400).json({ error: "Missing apiKey query parameter" });
    }

    try {
      if (isAdminConfigured && firestoreDb) {
        // Find user by apiKey
        const usersSnapshot = await firestoreDb.collection("users").where("apiKey", "==", apiKey).limit(1).get();
        if (usersSnapshot.empty) {
          return res.status(403).json({ error: "Invalid apiKey" });
        }
        const userDoc = usersSnapshot.docs[0];
        const userId = userDoc.id;

        // Fetch logs for this userId
        const logsSnapshot = await firestoreDb.collection("logs")
          .where("userId", "==", userId)
          .orderBy("timestamp", "desc")
          .limit(100)
          .get();

        const logs = logsSnapshot.docs.map((doc: any) => ({
          id: doc.id,
          ...doc.data()
        }));

        return res.json({ logs });
      } else {
        // Fallback memory state logs
        const user = Object.values(memoryUsers).find(u => u.apiKey === apiKey);
        if (!user) {
          return res.status(403).json({ error: "Invalid apiKey" });
        }
        const userLogs = memoryLogs.filter(l => l.userId === user.userId);
        return res.json({ logs: userLogs });
      }
    } catch (err: any) {
      console.error("[SERVER] Error retrieving logs:", err);
      return res.status(500).json({ error: err.message });
    }
  });

  // Unified Server-Side OpenAI-Compatible API Gateway Proxy
  // Clients hit: http://localhost:3000/api/v1/images/generations
  app.post("/api/v1/images/generations", async (req, res) => {
    const startTime = Date.now();
    const authHeader = (req.headers.authorization || req.header("Authorization") || "") as string;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: {
          message: "Authentication required. Provide a valid Bearer token.",
          type: "invalid_request_error",
          param: null,
          code: "invalid_api_key"
        }
      });
    }

    const clientKey = authHeader.substring(7); // Remove 'Bearer '
    let userRecord: any = null;

    // Verify key in Firestore or Memory
    try {
      if (isAdminConfigured && firestoreDb) {
        const userSnap = await firestoreDb.collection("users").where("apiKey", "==", clientKey).limit(1).get();
        if (!userSnap.empty) {
          userRecord = userSnap.docs[0].data();
        }
      } else {
        userRecord = Object.values(memoryUsers).find(u => u.apiKey === clientKey);
      }
    } catch (err) {
      console.error("[SERVER] Key validation error:", err);
    }

    if (!userRecord) {
      return res.status(401).json({
        error: {
          message: "Invalid API authorization key.",
          type: "invalid_request_error",
          param: null,
          code: "invalid_api_key"
        }
      });
    }

    // Parse and validate prompt body arguments
    const { prompt, model: requestedModel, size = "512x512", response_format = "b64_json" } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: {
          message: "Prompt parameter is required and must be a non-empty string.",
          type: "invalid_request_error",
          param: "prompt",
          code: "parameter_missing"
        }
      });
    }

    // Map model names to optimal Cloudflare identifiers & fix client spelling typos in-flight
    const modelMap: Record<string, string> = {
      "flux": "@cf/black-forest-labs/flux-1-schnell",
      "flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
      "@cf/black-forest-labs/flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
      "@cf/blackforestlabs/flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
      "blackforestlabs/flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
      "sd-xl": "@cf/stabilityai/stable-diffusion-xl-base-1.0",
      "stable-diffusion-xl": "@cf/stabilityai/stable-diffusion-xl-base-1.0",
      "sd-xl-lightning": "@cf/bytedance/stable-diffusion-xl-lightning",
      "stable-diffusion-xl-lightning": "@cf/bytedance/stable-diffusion-xl-lightning",
      "stable-diffusion-v1.5": "@cf/stabilityai/stable-diffusion-v1-5-img2img"
    };

    let selectedModel = "@cf/black-forest-labs/flux-1-schnell"; // Default
    if (requestedModel) {
      let normalized = requestedModel.toLowerCase().trim();
      normalized = normalized.replace("blackforestlabs", "black-forest-labs");
      normalized = normalized.replace("black_forest_labs", "black-forest-labs");
      
      if (modelMap[normalized]) {
        selectedModel = modelMap[normalized];
      } else if (normalized.startsWith("@cf/")) {
        selectedModel = normalized;
      }
    }

    let width = 512;
    let height = 512;
    const sizeMatch = size.match(/^(\d+)x(\d+)$/);
    if (sizeMatch) {
      width = parseInt(sizeMatch[1], 10);
      height = parseInt(sizeMatch[2], 10);
    }

    const { cloudflareAccountId, cloudflareApiToken } = userRecord;

    interface LogData {
      userId: string;
      apiKey: string;
      timestamp: string;
      prompt: string;
      model: string;
      size: string;
      status: number;
      durationMs: number;
      source: string;
      errorMessage?: string;
      imagePreview?: string;
    }

    // Function to capture and write logs server side
    const recordRequestLog = async (logPayload: Partial<LogData>) => {
      const logEntry = {
        userId: userRecord.userId,
        apiKey: clientKey,
        timestamp: new Date().toISOString(),
        prompt,
        model: selectedModel,
        size,
        source: "direct_api",
        ...logPayload
      };
      
      try {
        if (isAdminConfigured && firestoreDb) {
          await firestoreDb.collection("logs").add(logEntry);
        } else {
          memoryLogs.unshift(logEntry);
          if (memoryLogs.length > 50) memoryLogs.pop(); // limit size
        }
      } catch (err) {
        console.error("[SERVER] Failed to save server-side log:", err);
      }
    };

    // If Cloudflare config has account details, proxy the call directly
    if (cloudflareAccountId && cloudflareApiToken) {
      try {
        const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${cloudflareAccountId}/ai/run/${selectedModel}`;
        const cfResponse = await fetch(cfUrl, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${cloudflareApiToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            prompt,
            width,
            height
          })
        });

        const status = cfResponse.status;
        const durationMs = Date.now() - startTime;

        if (status !== 200) {
          const rawError = await cfResponse.text();
          let parsedError = rawError;
          try {
            const errObj = JSON.parse(rawError);
            parsedError = errObj?.errors?.[0]?.message || errObj?.messages?.[0] || rawError;
          } catch {}

          await recordRequestLog({
            status,
            durationMs,
            errorMessage: `Cloudflare HTTP reject: [${status}] ${parsedError}`
          });

          return res.status(status).json({
            error: {
              message: `Workers AI Model Execution Failed: ${parsedError}`,
              type: "api_error",
              param: null,
              code: "execution_failure"
            }
          });
        }

        // Return image content mapped back to OpenAI format
        const imageBuffer = await cfResponse.arrayBuffer();
        const base64Content = Buffer.from(imageBuffer).toString("base64");

        if (!base64Content) {
          throw new Error("Cloudflare did not return any image data stream!");
        }

        await recordRequestLog({
          status: 200,
          durationMs,
          imagePreview: `data:image/png;base64,${base64Content.substring(0, 80)}...`
        });

        return res.json({
          created: Math.floor(Date.now() / 1000),
          data: [
            {
              b64_json: base64Content,
              revised_prompt: prompt
            }
          ]
        });

      } catch (err: any) {
        const durationMs = Date.now() - startTime;
        await recordRequestLog({
          status: 500,
          durationMs,
          errorMessage: err.message || String(err)
        });

        return res.status(500).json({
          error: {
            message: `Workers AI Proxy failed: ${err.message || err}`,
            type: "api_error",
            param: null,
            code: "proxy_failure"
          }
        });
      }
    } else {
      // Memory Sandbox mode fallback for early tests
      const durationMs = Date.now() - startTime;
      const mockBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      
      await recordRequestLog({
        status: 200,
        durationMs,
        imagePreview: `data:image/png;base64,${mockBase64}`
      });

      return res.json({
        created: Math.floor(Date.now() / 1000),
        data: [
          {
            b64_json: mockBase64,
            revised_prompt: prompt
          }
        ]
      });
    }
  });

  // Vite development middleware vs Static Production bundle delivery
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] Fullstack engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
