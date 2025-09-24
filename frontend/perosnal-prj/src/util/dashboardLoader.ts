// dashboardLoader.js
import { redirect } from "react-router-dom";
import { getAuthToken } from "./auth";

export async function dashboardLoader() {
  const token = getAuthToken();

  console.log("token***", token);
  if (!token) {
    throw redirect("/login");
  }
  return null; // proceed if authenticated
}

export async function publicLoader() {
  const token = getAuthToken();

  console.log("token***", token);
  if (token) {
    throw redirect("/dashboard");
  }
  return null; // proceed if authenticated
}
