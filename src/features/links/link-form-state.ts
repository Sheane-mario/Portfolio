export type LinkFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialLinkFormState: LinkFormState = {
  status: "idle",
  message: "",
  errors: {},
};

