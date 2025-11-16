// Placeholder AI automation functions
// Replace these with actual API calls when you add your API keys

export async function breakDownSyllabus(text: string): Promise<string[]> {
  // TODO: Implement with OpenAI/Anthropic API
  // For now, split by newlines and clean up
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export async function recommendNextTopic(
  completedTopics: string[],
  allTopics: string[]
): Promise<string> {
  // TODO: Implement with AI API
  // For now, return first incomplete topic
  return (
    allTopics.find((topic) => !completedTopics.includes(topic)) ||
    "All topics completed!"
  );
}

export async function predictCompletionDate(
  currentProgress: number,
  studyHoursPerWeek: number
): Promise<string> {
  // TODO: Implement with AI prediction
  const remainingProgress = 100 - currentProgress;
  const weeksNeeded = Math.ceil(remainingProgress / (studyHoursPerWeek * 2));
  const completionDate = new Date();
  completionDate.setDate(completionDate.getDate() + weeksNeeded * 7);

  return completionDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function summarizeStudySession(
  logs: Array<{ topic: string; duration: number; notes?: string }>
): Promise<string> {
  // TODO: Implement with AI API
  const totalMinutes = logs.reduce((sum, log) => sum + log.duration, 0);
  const topics = logs.map((log) => log.topic).join(", ");

  return `Studied for ${
    Math.round((totalMinutes / 60) * 10) / 10
  } hours. Topics covered: ${topics}.`;
}
