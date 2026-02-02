import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image") as File;

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString("base64");

    // Determine media type
    const mediaType = imageFile.type as
      | "image/jpeg"
      | "image/png"
      | "image/gif"
      | "image/webp";

    // Call Claude API with vision
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: base64Image,
              },
            },
            {
              type: "text",
              text: `You are a sommelier and food expert. Analyze this food image and recommend a wine pairing.

Please respond with a JSON object in this exact format (no markdown, just the JSON):
{
  "foodAnalysis": {
    "identifiedDish": "Name/description of the dish",
    "ingredients": ["ingredient1", "ingredient2", ...],
    "cuisineType": "Type of cuisine (e.g., Italian, French, Asian)",
    "flavorProfile": ["flavor1", "flavor2", ...],
    "assumptions": ["assumption1", "assumption2", ...]
  },
  "wineRecommendation": {
    "wine": "Specific wine recommendation",
    "style": "Description of the wine style",
    "region": "Recommended region (optional)",
    "priceRange": "Budget/Mid-range/Premium (optional)"
  },
  "pairingExplanation": "Detailed explanation of why this wine pairs well with this food, including how the flavors complement each other"
}

For the assumptions field, be explicit about what you're inferring that isn't directly visible - for example:
- Seasonings or spices you assume are used
- Cooking method assumptions
- Temperature assumptions (served hot/cold)
- Portion context (main course vs appetizer)
- Any ingredients that might be present but not clearly visible

Be specific and helpful in your wine recommendation, considering the dish's weight, flavors, and cooking method.`,
            },
          ],
        },
      ],
    });

    // Extract the text content from the response
    const textContent = response.content.find((block) => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Parse the JSON response
    const result = JSON.parse(textContent.text);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error analyzing image:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `API Error: ${error.message}` },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to analyze image" },
      { status: 500 }
    );
  }
}
