export type JournalFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialJournalFormState: JournalFormState = {
  status: "idle",
  message: "",
  errors: {},
};
