// src/cli/index.ts
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { load } from 'js-yaml';
import { runPipeline } from '../core/orchestrator.js';
import { FeatureRequest } from '../core/types.js';

const yamlPath = join(process.cwd(), 'pipelines', 'feature.yaml');

if (!existsSync(yamlPath)) {
  console.error(`Error: Configuration file not found at ${yamlPath}`);
  process.exit(1);
}

try {
  const fileContents = readFileSync(yamlPath, 'utf8');
  const request = load(fileContents) as FeatureRequest;

  runPipeline(request);
} catch (error) {
  console.error('Failed to parse feature pipeline configuration:', error);
  process.exit(1);
}