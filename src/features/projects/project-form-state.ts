export type ProjectFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialProjectFormState: ProjectFormState = {
  status: "idle",
  message: "",
  errors: {},
};

