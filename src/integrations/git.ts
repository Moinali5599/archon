// src/integrations/git.ts
import { execSync } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { TaskPlan } from '../core/types.js';

export function createBranchAndCommit(plan: TaskPlan, workspaceRoot: string): void {
  const branchName = `archon/${plan.featureName}`;
  const tasksDir = join(workspaceRoot, 'tasks');
  const filePath = join(tasksDir, `${plan.featureName}.md`);

  // Ensure tasks directory exists
  if (!existsSync(tasksDir)) {
    mkdirSync(tasksDir, { recursive: true });
  }

  try {
    console.log(`   ↳ Creating and switching to branch: ${branchName}`);
    execSync(`git checkout -b ${branchName}`, { stdio: 'pipe' });

    console.log(`   ↳ Writing task plan to: tasks/${plan.featureName}.md`);
    writeFileSync(filePath, plan.markdownContent, 'utf-8');

    console.log(`   ↳ Staging and committing changes...`);
    execSync(`git add ${filePath}`, { stdio: 'pipe' });
    execSync(`git commit -m "chore(archon): scaffold task plan for ${plan.featureName}"`, { stdio: 'pipe' });

  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Git automation failed: ${error.message}`);
    }
    throw error;
  }
}