
import { GoogleGenAI } from "@google/genai";


const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

const MAX_LENGTH = 12000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { notes, style } = body;

    // Validate input
    if (typeof notes !== "string" || !notes.trim()) {
      return Response.json(
        { error: "Please enter your study material." },
        { status: 400 }
      );
    }

    if (notes.length > MAX_LENGTH) {
      return Response.json(
        { error: "Your text exceeds the 12,000 character limit." },
        { status: 400 }
      );
    }

    const allowedStyles = [
      "Quick Summary",
      "Detailed Summary",
      "Bullet Points",
      "Exam Preparation Notes",
    ];

    if (!allowedStyles.includes(style)) {
      return Response.json(
        { error: "Please select a valid summary style." },
        { status: 400 }
      );
    }

    const prompt = `
You are StudyMate AI, an educational assistant.

Create a ${style} from the following study material.

Instructions:
- Use simple and student-friendly language.
- Preserve important concepts and definitions.
- Do not invent information.
- Organize the answer with meaningful headings.
- Make the result easy to understand and revise.

Study Material:
${notes}
`;

    const result = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result) {
            const text = chunk.text ?? "";
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch {
          controller.error(new Error("AI response generation failed."));
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Summarization error:", error);

    return Response.json(
      { error: "Something went wrong while generating your summary." },
      { status: 500 }
    );
  }
}
