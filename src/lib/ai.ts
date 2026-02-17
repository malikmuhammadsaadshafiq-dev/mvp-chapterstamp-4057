export async function askAI(prompt: string, systemPrompt?: string): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, systemPrompt }),
  });
  
  if (!res.ok) {
    const error = await res.text();
    throw new Error(`AI request failed: ${error}`);
  }
  
  const data = await res.json();
  return data.result;
}

export interface ChapterAnalysis {
  timestamp: number;
  title: string;
  description?: string;
}

export async function analyzeVideoChapters(videoName: string, duration: number): Promise<ChapterAnalysis[]> {
  const systemPrompt = `You are a video content analysis expert. Analyze the video filename and duration to generate logical chapter timestamps.
  Return ONLY a JSON array of chapters with format: [{"timestamp": seconds, "title": "Chapter Title", "description": "Brief description"}].
  Generate 6-10 chapters based on the video length. Timestamps must be in ascending order starting from 0.
  For a tutorial video, chapters might include: Intro, Setup, Main Content sections, Conclusion.
  For a vlog: Introduction, Location 1, Activity 1, Location 2, Outro.
  Make titles concise (2-4 words) and SEO-friendly.`;
  
  const prompt = `Analyze this video and generate chapters:
  Filename: ${videoName}
  Duration: ${duration} seconds (${Math.floor(duration / 60)} minutes)
  
  Generate appropriate chapter markers that would help viewers navigate this content.`;
  
  const response = await askAI(prompt, systemPrompt);
  
  try {
    const cleaned = response.replace(/```json\n?|\n?```/g, "").trim();
    const chapters = JSON.parse(cleaned);
    return chapters.map((c: any) => ({
      timestamp: Math.max(0, Math.min(duration, c.timestamp)),
      title: c.title || "Untitled Chapter",
      description: c.description || "",
    }));
  } catch (e) {
    console.error("Failed to parse AI response:", response);
    throw new Error("Invalid chapter format returned from AI");
  }
}