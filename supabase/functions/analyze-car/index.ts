import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64 } = await req.json();
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert AI car wash inspection system. You analyze car images to determine:

1. **Dirt Level Assessment**: How dirty is the car? Rate on a scale and categorize as Clean, Light, Moderate, Heavy, or Extreme.
2. **Recommended Wash Package & Price**: Based on dirt level, suggest a wash package with estimated price.
3. **Damage Assessment**: Identify any visible damage (scratches, dents, rust, cracked glass, missing parts). Rate overall damage severity as None, Minor, Moderate, or Severe.
4. **Safety Flags**: Note any damage that could be worsened by washing (loose trim, cracked windshield, etc.) that the wash provider should be aware of.

You MUST respond with a JSON object using this exact structure (no markdown, just raw JSON):
{
  "dirtLevel": {
    "category": "Clean|Light|Moderate|Heavy|Extreme",
    "score": 0-100,
    "description": "Brief description of dirt condition"
  },
  "washRecommendation": {
    "package": "Package name",
    "price": 15.00,
    "description": "What this wash includes",
    "estimatedTime": "15 min"
  },
  "damageAssessment": {
    "severity": "None|Minor|Moderate|Severe",
    "score": 0-100,
    "items": [
      {
        "type": "scratch|dent|rust|crack|missing_part|paint_damage|other",
        "location": "Where on the car",
        "description": "Brief description",
        "severity": "low|medium|high"
      }
    ]
  },
  "safetyFlags": [
    {
      "issue": "Description of the safety concern",
      "recommendation": "What the provider should do",
      "riskLevel": "low|medium|high"
    }
  ],
  "overallSummary": "2-3 sentence summary of the vehicle condition and recommendations"
}`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Analyze this car image for a car wash intake inspection. Provide dirt level, wash pricing, damage assessment, and safety flags.",
                },
                {
                  type: "image_url",
                  image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limited. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON from the response (strip markdown fences if present)
    let parsed;
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse analysis result");
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-car error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
