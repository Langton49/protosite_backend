import { OpenAI } from "openai";
import { Agent, run } from "@openai/agents";
import { agentInstructions, completionsPrompt } from "./prompts";
import { generatedAppSchema } from "./schemas";
import dotenv from "dotenv";
dotenv.config();

class OpenAiService {
  private openAiClient: OpenAI;
  private agent: Agent<unknown, typeof generatedAppSchema>;
  private agentInstructions = agentInstructions;
  private completionsPrompt = completionsPrompt;
  private model = "gpt-4.1";

  constructor() {
    this.openAiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.agent = new Agent({
      name: "protosite-dev",
      model: this.model,
      instructions: this.agentInstructions,
      outputType: generatedAppSchema,
    });
  }

  private getImageMimeType(buffer: Buffer) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return "image/jpeg";
    }
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return "image/png";
    }

    return "image/jpeg";
  }

  async getImageDesc(buffer: Buffer) {
    try {
      const mimeType = this.getImageMimeType(buffer);
      const response = await this.openAiClient.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: this.completionsPrompt,
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${buffer.toString("base64")}`,
                  detail: "high",
                },
              },
            ],
          },
        ],
        max_tokens: 5000,
      });

      return response.choices[0].message.content || "No description available";
    } catch (error) {
      throw new Error(
        "Failed to analyze image. Something has gone wrong with the OpenAI model."
      );
    }
  }

  async generateCode(desc: string) {
    try {
      const response = await run(
        this.agent,
        `Read this description and create the Vite + React website:
            ${desc}`
      );

      return response.finalOutput;
    } catch (error) {
      throw new Error("App generation failed. Try again shortly.");
    }
  }
}

const openAiClient = new OpenAiService();
export default openAiClient;
