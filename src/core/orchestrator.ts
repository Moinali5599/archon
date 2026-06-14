// src/core/orchestrator.ts
import { generateTaskPlan } from '../integrations/azureOai';
import { createBranchAndCommit } from '../integrations/git';
import { FeatureRequest } from './types';

/**
 * Runs the end-to-end Archon automation pipeline.
 * Sequences the LLM generation and local Git automation side-effects.
 */
export async function runPipeline(request: FeatureRequest): Promise<void> {
  // Validate input before initiating external I/O
  if (!request.title || !request.description) {
    throw new Error("Invalid pipeline execution: 'title' and 'description' are required.");
  }

  console.log(`\n🚀 [Archon] Initiating pipeline for: "${request.title}"`);
  
  try {
    // Stage 1: Call DeepSeek-V4-Flash via Azure Serverless MaaS
    console.log(`🧠 [1/2] Consulting DeepSeek-V4-Flash for task decomposition...`);
    const plan = await generateTaskPlan(request);
    
    if (!plan.featureName || !plan.markdownContent) {
      throw new Error("LLM failed to return a valid structured TaskPlan.");
    }

    // Stage 2: Create local branch, write Markdown, and commit
    console.log(`🌿 [2/2] Running local Git integration...`);
    createBranchAndCommit(plan, process.cwd());
    
    console.log(`\n🎉 [Archon] Execution successful!`);
    console.log(`👉 Next step: Open your editor, switch to 'archon/${plan.featureName}', and run GitHub Copilot Agent Mode on 'tasks/${plan.featureName}.md'.\n`);

  } catch (error) {
    console.error(`\n❌ [Archon] Pipeline execution aborted due to an error:`);
    if (error instanceof Error) {
      console.error(`   Reason: ${error.message}`);
    } else {
      console.error(`   Unknown Error:`, error);
    }
    process.exit(1);
  }
}