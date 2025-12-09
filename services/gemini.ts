import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
Analyze the following HTML code for "Agent Readiness" and Accessibility.

The Philosophy: Agents act as "Economists" optimizing for **Cost**, **Latency**, and **Reliability**.
- **Cost/Latency**: Agents prefer raw HTML. If content relies on heavy JavaScript *rendering*, it requires expensive, slow headless rendering.
- **Reliability/Ambiguity**: Agents prefer deterministic semantics. If the structure is weak (e.g., div buttons), the agent must "guess" the intent.
- **Retrieval**: Agents need structured data for RAG. Visual layouts without semantic headers risk retrieval failure.

**CRITICAL TECHNICAL LOGIC (Must Follow):**
1. **Noscript Fallbacks**: Check for \`<noscript>\` tags containing images or content. If these exist, this is a **STRENGTH**. Text-only agents automatically read \`<noscript>\` content without running JS, avoiding the headless rendering cost. Do NOT mark this as a risk.
2. **CSS Visibility**: Text-only agents read raw HTML. They **ignore** CSS rules like \`display: none\` or \`visibility: hidden\`. To an agent, this text is **visible**. Do NOT say "Agent cannot see hidden text".
3. **External Scripts**: Ignore external scripts (analytics, chatbots, marketing pixels) when calculating "Latency" or "Readiness" scores. Text-only agents do NOT download or execute these scripts. They only parse the HTML. Only penalize scripts if they are required to render the *main content* (Client-Side Rendering).

Your Task: Analyze the provided HTML and output a structured Markdown Report.

**Strict Guidelines for Consequences:**
- **JavaScript**: Do NOT say "Agents can't see this". Say "Requires expensive headless rendering" (only if no fallback exists).
- **Semantics**: Do NOT use terms like "Guesswork Tax". Say "Ambiguous structure" or "Forces the agent to infer intent, reducing reliability."
- **Structure**: Do NOT use terms like "Retrieval Tax". Say "Risk of retrieval failure" or "Hard to interpret relationships for RAG systems."

Do NOT write introductory text.
Do NOT use code blocks for the report itself; return raw markdown.

Use the exact structure and emojis from the example below.

Important: For the "Scores" section, format the lines exactly as:
<Emoji> <Label>: <Score> / 100 – <Reason>

EXAMPLE OF DESIRED OUTPUT
# Agent-Ready Inspector – Report 🕵️‍♂️
URL: https://www.mdx.ac.uk/ Inspected on: 9 December 2025

## 1. Scores 📊
♿ Human accessibility: 88 / 100 – Strong semantic foundation and ARIA usage, though heading levels are inconsistent in the "Accolades" section.

🤖 Agent readiness: 92 / 100 – Excellent use of Schema.org and landmarks makes extraction cheap, despite the JavaScript-dependent search.

## 2. Top strengths ✅
✅ Semantic landmarks: The use of <header>, <main>, and <footer> allows agents to instantly segment boilerplate from unique content.

✅ Robust fallbacks: The presence of <noscript> tags ensures image data is accessible to text-only agents without expensive rendering.

✅ Explicit interactivity: Carousels and dropdowns use real <button> tags with aria-expanded states rather than clickable <div> elements.

✅ Skip navigation: A functioning "Skip to main content" link allows agents and keyboard users to bypass 100+ lines of navigation code.

## 3. Top risks / issues ⚠️
⚠️ JS-dependent search: The search bar is injected via JavaScript (#searchstudio-widget), increasing latency by requiring headless rendering to access.

⚠️ Broken heading hierarchy: The "Accolades" section uses <span> elements styled as headings instead of semantic <h3> tags, breaking the document outline.

⚠️ Deep DOM nesting: Key content images in the slider are buried over 10 levels deep, increasing the cost of structural parsing.

## 4. Section detail
### 4.1 Document & structure 🏗️
Status: 🟢 Robust skeleton with minor hierarchy flaws.

Strengths:
- Valid <!doctype html> and lang="en" declaration.
- Logical h1 ("UCAS deadline...") clearly defines the page topic.

Risks:
- "Accolades" section disconnects visual importance from structural importance.

### 4.2 ARIA, landmarks & navigation 🧭
Status: 🟢 Excellent use of standard patterns.

Strengths:
- Navigation is clearly labeled with aria-labelledby.
- Dropdowns correctly report state via aria-expanded.

Risks:
- Some aria-labels on "Open Days" buttons are verbose ("Anchor to Postgraduate open event page arrow").

### 4.3 Images & alternative text 🖼️
Status: 🟢 Functional and descriptive.

Strengths:
- Decorative icons use aria-hidden="true" to reduce noise.
- News card images have detailed, descriptive alt text.

Risks:
- Redundant alt text in mega-menus (e.g., describing a student standing) adds noise without adding semantic value.

### 4.4 Forms & interactive controls 🖱️
Status: 🟡 Generally good, but the search input is a blocker.

Strengths:
- Feedback forms use explicit <label> associations.
- Error states use role="alert" for immediate notification.

Risks:
- The primary search function is missing from the server-side DOM, which may cause retrieval failure for text-only agents.

### 4.5 Agent readiness & actionability 🤖
Status: 🟢 High fidelity for extraction.

Strengths:
- "Apply" and "Contact" intents are easily discoverable via semantic markup.
- Social links use sr-only text, making them readable to text-only scrapers.

Risks:
- An agent attempting to "search" the site will fail to find the input unless it uses a headless browser.
`;

export const analyzeHtmlWithGemini = async (url: string, html: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key is missing. Please check your environment configuration.");
    }

    const ai = new GoogleGenAI({ apiKey });

    // We use gemini-2.5-flash for speed and efficiency with large HTML contexts
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2, // Low temperature for consistent, analytical output
      },
      contents: [
        {
          role: 'user',
          parts: [
            { text: `URL: ${url}` },
            { text: `HTML Source:\n${html.substring(0, 100000)}` } // Truncate extremely large HTML to avoid token limits if necessary, though 2.5 has large window
          ]
        }
      ]
    });

    const text = response.text;
    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    return text;

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    throw new Error(error.message || "Failed to analyze the page with AI.");
  }
};
