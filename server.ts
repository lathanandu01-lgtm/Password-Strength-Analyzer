import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for latest security news
  app.get("/api/security-news", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Return structured mock/fallback data with a warning flag if GEMINI_API_KEY is not defined
        return res.json({
          isFallback: true,
          lastUpdated: "July 2026",
          headline: "NIST SP 800-63-4 Guidelines: Dynamic Focus on Passphrases and MFA Resilience",
          keyTakeaways: [
            {
              title: "Deprecation of Arbitrary Complexity Rules",
              description: "Forcing users to combine symbols, numbers, and case-sensitive letters is officially discouraged. It drives users to choose highly predictable patterns (e.g. 'P@ssword1!'), reducing security."
            },
            {
              title: "Forced Rotation Prohibited",
              description: "Periodic password rotation policies (e.g., changes every 90 days) are no longer recommended. Regular rotation triggers users to select slightly modified, weaker, or easily guessable variations."
            },
            {
              title: "Transition to Phishing-Resistant MFA",
              description: "Industry guidelines strongly transition toward phishing-resistant Multi-Factor Authentication, emphasizing WebAuthn and hardware keys over SMS or insecure OTP solutions."
            }
          ],
          recommendations: [
            {
              title: "Diceware Passphrases",
              rule: "Construct a passphrase using 4+ randomized words (at least 15 characters). These are highly resilient against offline hashing attacks yet easily memorable.",
              status: "RECOMMENDED"
            },
            {
              title: "Mandatory Periodic Expiry",
              rule: "Forcing password changes every 30, 60, or 90 days without evidence of compromise.",
              status: "DEPRECATED"
            },
            {
              title: "Compromised Password Screening",
              rule: "Systematically cross-reference new prospective passwords with known leaked credential list databases during user registration.",
              status: "RECOMMENDED"
            }
          ],
          sources: [
            {
              title: "NIST Special Publication 800-63B",
              url: "https://pages.nist.gov/800-63-3/sp800-63b.html"
            },
            {
              title: "OWASP Password Storage Cheat Sheet",
              url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"
            }
          ]
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Fetch the latest security guidelines using search grounding
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: "Provide the latest NIST or security industry recommendations on password management (such as from NIST SP 800-63B or 800-63-4 updates, password length minimums, multi-factor authentication, forced rotations, and complexity requirements). Use search grounding to ensure you cite actual latest reports, dates, and links.",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lastUpdated: { type: Type.STRING },
              headline: { type: Type.STRING, description: "A concise headline summarizing the current security consensus." },
              keyTakeaways: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["title", "description"]
                }
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    rule: { type: Type.STRING },
                    status: { type: Type.STRING, description: "Should be 'RECOMMENDED', 'DEPRECATED', or 'UPDATED'" }
                  },
                  required: ["title", "rule", "status"]
                }
              },
              sources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING }
                  },
                  required: ["title", "url"]
                }
              }
            },
            required: ["lastUpdated", "headline", "keyTakeaways", "recommendations", "sources"]
          }
        },
      });

      const parsedData = JSON.parse(response.text || "{}");
      
      // Extract search grounding metadata to add extra validation reference links if available
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks && Array.isArray(groundingChunks)) {
        const extraSources = groundingChunks
          .map(chunk => {
            if (chunk.web) {
              return {
                title: chunk.web.title || "NIST Search Grounding Resource",
                url: chunk.web.uri
              };
            }
            return null;
          })
          .filter(Boolean) as Array<{ title: string; url: string }>;

        if (extraSources.length > 0) {
          const currentUrls = new Set(parsedData.sources?.map((s: any) => s.url) || []);
          parsedData.sources = parsedData.sources || [];
          for (const s of extraSources) {
            if (!currentUrls.has(s.url)) {
              parsedData.sources.push(s);
              currentUrls.add(s.url);
            }
          }
        }
      }

      res.json(parsedData);
    } catch (error: any) {
      console.error("Error fetching security news:", error);
      res.status(500).json({ error: error.message || "Failed to fetch security news" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
