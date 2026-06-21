export type CertificationFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string[] | undefined>;
  version?: number;
};

export const initialCertificationFormState: CertificationFormState = {
  status: "idle",
  message: "",
  errors: {},
};
