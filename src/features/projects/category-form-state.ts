export type CategoryFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialCategoryFormState: CategoryFormState = {
  status: "idle",
  message: "",
  errors: {},
};
