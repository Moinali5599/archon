// src/integrations/azureOai.ts
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { FeatureRequest, TaskPlan } from '../core/types.js';

// Load environment variables
dotenv.config();

const endpoint = process.env.AZURE_SERVERLESS_ENDPOINT;
const apiKey = process.env.AZURE_SERVERLESS_KEY;
const modelName = process.env.MODEL_NAME || 'DeepSeek-V4-Flash';

if (!endpoint || !apiKey) {
  throw new Error("Missing required environment variables: AZURE_SERVERLESS_ENDPOINT or AZURE_SERVERLESS_KEY");
}

// DeepSeek via Azure Serverless uses an OpenAI-compatible endpoint
const client = new OpenAI({
  baseURL: endpoint,
  apiKey: apiKey,
});

export async function generateTaskPlan(request: FeatureRequest): Promise<TaskPlan> {
  const systemPrompt = `You are an expert technical lead. Convert the user's feature request into a strictly formatted Markdown task list.
Use GitHub task list syntax (- [ ]). 
You must provide a short, kebab-case feature name on the very first line prefixed with 'NAME:'.
Example format:
NAME: feature-name
- [ ] Task 1
- [ ] Task 2`;

  const response = await client.chat.completions.create({
    model: modelName,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Feature: ${request.title}\nDescription: ${request.description}` }
    ],
    temperature: 0.2, // Low temperature for consistent formatting
  });

  const rawOutput = response.choices[0]?.message?.content || '';
  
  // Parse out the kebab-case branch name and markdown text
  const nameMatch = rawOutput.match(/NAME:\s*([a-z0-9-]+)/i);
  const featureName = nameMatch ? nameMatch[1].trim() : `feature-${Date.now()}`;
  
  // Strip out the NAME line to get clean markdown tasks
  const markdownContent = rawOutput.replace(/NAME:.*?\n/i, '').trim();

  return {
    featureName,
    markdownContent,
  };
}