export interface FeatureRequest {
  title: string;
  description: string;
}

export interface TaskPlan {
  featureName: string; // Used for the branch name (e.g., 'feat/user-auth')
  markdownContent: string; // The raw markdown to be saved
}