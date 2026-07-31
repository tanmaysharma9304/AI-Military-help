// ============================================================
// AI STRATEGY AGENT (OpenAI Responses API)
// ============================================================

const OPENAI_API_KEY = "Your-API-key";

const btn = document.getElementById("generateBtn");
const outputArea = document.getElementById("outputArea");

btn.addEventListener("click", generateStrategy);

async function generateStrategy() {

    const missionDesc = document.getElementById("missionDesc").value.trim();
    const missionType = document.getElementById("missionType").value;
    const terrainType = document.getElementById("terrainType").value;
    const priority = document.getElementById("priority").value;

    if (!missionDesc) {
        outputArea.innerHTML = `
        <div class="error-box">
            Please enter a mission description.
        </div>`;
        return;
    }

    btn.disabled = true;
    btn.textContent = "Analyzing...";

    outputArea.innerHTML = `
    <div class="loading">
        <div class="spinner"></div>
        Running AI Strategic Analysis...
    </div>`;

    const systemPrompt = `
You are an AI Strategy Agent.

Return ONLY VALID JSON.

Schema:

{
  "strategy":"string",
  "resources":["string"],
  "route":["string"]
}

Rules:
- Strategy under 80 words
- 4-6 resources
- 4-6 route steps
- No markdown
- JSON only
`;

    const userPrompt = `
Mission Description: ${missionDesc}

Mission Type: ${missionType}

Terrain: ${terrainType}

Priority: ${priority}
`;

    try {

        const response = await fetch(
            "https://api.openai.com/v1/responses",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },

                body: JSON.stringify({

                    model: "gpt-4.1-mini",

                    input: [
                        {
                            role: "system",
                            content: systemPrompt
                        },
                        {
                            role: "user",
                            content: userPrompt
                        }
                    ]

                })
            }
        );

        const data = await response.json();

        console.log(data);

        if (!response.ok) {
            throw new Error(JSON.stringify(data.error, null, 2));
        }

        // Extract text
        let text = "";

        if (data.output && data.output.length > 0) {

            for (const item of data.output) {

                if (item.content) {

                    for (const part of item.content) {

                        if (part.type === "output_text") {
                            text += part.text;
                        }

                    }

                }

            }

        }

        text = text.trim();

        console.log(text);

        const parsed = JSON.parse(text);

        renderOutput(parsed);

    }

    catch (err) {

        console.error(err);

        outputArea.innerHTML = `
        <div class="error-box">
            <strong>OpenAI Error</strong><br><br>
            ${escapeHtml(err.message)}
        </div>`;

    }

    finally {

        btn.disabled = false;
        btn.textContent = "Generate Strategy";

    }

}

function renderOutput(parsed) {

    const resources = (parsed.resources || [])
        .map(x => `<li>${escapeHtml(x)}</li>`)
        .join("");

    const route = (parsed.route || [])
        .map(x => `<li>${escapeHtml(x)}</li>`)
        .join("");

    outputArea.innerHTML = `

<div class="output-grid">

<div class="card">

<h3>Engagement Strategy</h3>

<p>${escapeHtml(parsed.strategy || "")}</p>

</div>

<div class="card">

<h3>Required Resources</h3>

<ul>

${resources}

</ul>

</div>

<div class="card">

<h3>Route Plan</h3>

<ul>

${route}

</ul>

</div>

</div>

`;

}

function escapeHtml(text) {

    if (!text) return "";

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}