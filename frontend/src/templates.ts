import { Code2, BookOpen, Mail, ChartNoAxesCombined, Image, ListChecks, FileText, MessagesSquare } from "lucide-react";
import { initialDraft, type Draft } from "../../shared/types";

function template(title: string, icon: typeof Code2, draft: Partial<Draft>) {
  return {title, icon, draft: {...initialDraft, ...draft}};
}

export const templates = [
  template("Code review", Code2, {
    prompt: "Review this Python function for correctness and time complexity. Suggest a simpler implementation.\n\n[code]",
    llmTarget: "claude", tone: "technical", framework: "role_action", constraints: "Preserve the public interface and avoid new dependencies.", format: "List issues by severity, then provide corrected code and two pytest cases."
  }),
  template("Study guide", BookOpen, {
    prompt: "Explain [topic] using an example from CrowdSense, a bus crowd prediction app for Hyderabad.",
    audience: "A computer science student preparing for interviews", tone: "friendly", format: "Intuition, worked example and one interview question with a model answer."
  }),
  template("Email", Mail, {
    prompt: "Write a follow-up email to [recipient] about [project]. Ask for feedback and suggest a time to meet.",
    llmTarget: "chatgpt", constraints: "Keep it under 120 words and leave dates open."
  }),
  template("Research brief", ChartNoAxesCombined, {
    prompt: "Compare [method_a] and [method_b] for predicting bus occupancy from historical data.",
    tone: "academic", framework: "academic", format: "A comparison table with supporting sources and a brief recommendation."
  }),
  template("Visual concept", Image, {
    prompt: "A Hyderabad city bus crossing a bridge at sunrise, seen from [viewpoint] --ar 16:9",
    llmTarget: "midjourney", tone: "creative", format: "Layered paper cutout illustration"
  }),
  template("Learning plan", ListChecks, {
    prompt: "Make a two-week study plan for [skill] using [minutes] minutes per day.",
    constraints: "Include a practical exercise each day and a weekly checkpoint.", tone: "concise", framework: "role_action"
  }),
  template("Meeting summary", FileText, {
    prompt: "Summarize these meeting notes. Separate decisions, action items and unresolved questions.\n\n[notes]",
    constraints: "Keep unknown owners and deadlines marked as unassigned.", tone: "concise", llmTarget: "claude"
  }),
  template("Text classifier", MessagesSquare, {
    prompt: "Classify this customer message by intent using the categories [labels].\n\n[message]",
    framework: "few_shot", format: "Return one allowed label and a one-sentence reason.", llmTarget: "chatgpt"
  })
];
