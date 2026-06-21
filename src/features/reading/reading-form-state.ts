export type ReadingFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialReadingFormState: ReadingFormState = {
  status: "idle",
  message: "",
  errors: {},
};
