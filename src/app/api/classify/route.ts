import { generateObject, generateText } from "ai";
import { google } from "@ai-sdk/google";
import { NextResponse } from "next/server";
import { nbaCardSchema } from "@/lib/schema";

const model = google("models/gemini-2.5-flash");

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    // 1. Validate file presence
    if (!file) {
      return NextResponse.json(
        { error: "No file provided", reason: "no_file_provided" },
        { status: 400 }
      );
    }

    // 2. Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`,
          reason: "file_too_large",
        },
        { status: 400 }
      );
    }

    // 3. Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: `File type not allowed. Allowed types: ${ALLOWED_MIME_TYPES.join(
            ", "
          )}`,
          reason: "unsupported_file_type",
        },
        { status: 400 }
      );
    }

    // 4. Process file
    const buffer = await file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const dataUrl = `data:${file.type};base64,${base64}`;

    console.log("File received:", dataUrl.slice(0, 30) + "...");

    // 5. Validate image content (Is it an NBA PSA card?)
    const { text: classificationResult } = await generateText({
      model,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Does this image contain a PSA-graded NBA trading card?
                Respond only with "yes" or "no". Then, on a new line, explain your reasoning briefly.
              `,
            },
            {
              type: "image",
              image: dataUrl,
            },
          ],
        },
      ],
    });

    console.log("Validation result:", classificationResult);
    const normalized = classificationResult.trim().toLowerCase();
    const isValidCard = normalized.startsWith("yes");

    if (!isValidCard) {
      const reason = classificationResult
        .trim()
        .split("\n")
        .slice(1) // remove the "no" part
        .join(" ")
        .trim();

      return NextResponse.json(
        {
          error: "image_not_supported",
          reason:
            reason || "The image does not appear to be a PSA-graded NBA card.",
        },
        { status: 400 }
      );
    }

    // 6. Call AI model to classify the NBA card
    const { object } = await generateObject({
      model,
      schema: nbaCardSchema,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Analyze this NBA card image.
                Return a JSON object with the following structure:
                {
                  "player": "string",
                  "team": "string",
                  "year": "number",
                  "grade": "string",
                  "rarity": "string",
                  "type": "string",
                  "subtype": "string",
                  "description": "string",
                  "confidence": "string",
                  "processing_time": "string",
                  "model_version": "string",
                  "notes": "string",
                  "warnings": "string",
                  "disclaimer": "string"
                }
                Be as accurate and detailed as possible. Only return a response that matches the schema strictly.
              `,
            },
            {
              type: "image",
              image: dataUrl,
            },
          ],
        },
      ],
    });

    // 7. Return structured response
    return NextResponse.json(object);
  } catch (error) {
    console.error("Classification error:", error);
    return NextResponse.json(
      {
        error: "Failed to classify the card",
        reason: (error as Error).message || "unknown_error",
      },
      { status: 500 }
    );
  }
}
