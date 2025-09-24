export interface loginResponse {
  accessToken: string;
  message: string;
  success: boolean;
  role:  "user" | "doctor"
}
