export type BlogFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialBlogFormState: BlogFormState = {
  status: "idle",
  message: "",
  errors: {},
};
