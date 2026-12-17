export type Note = {
  id: string;
  title: string;
  content: string;
  summary?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
};

export type AiAction = "summary" | "tags";

export type AiProposal =
  | { action: "summary"; value: string }
  | { action: "tags"; value: string[] };
