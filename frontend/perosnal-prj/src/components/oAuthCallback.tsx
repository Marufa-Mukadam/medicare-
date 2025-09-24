import { Box } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { store } from "../util/redux/store";
import { googleLogin } from "../util/queries/authQueries";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { toastError, toastSuccess } from "../util/toast";
import { setAccessToken, setRole } from "../util/redux/slice";

export const OAuthCallback = () => {
  const navigate = useNavigate();
  const { data, error } = useQuery({
    queryKey: ["oauthCallback"],
    queryFn: googleLogin,
  });

  useEffect(() => {
    if (data) {
      console.log(data);
      store.dispatch(setAccessToken(data.accessToken));
      store.dispatch(setRole("user"));

      toastSuccess("Logged in successfully");
      navigate("/dashboard");
    }
    if (error) {
      toastError(
        "Something went wrong during login, please check your credentials"
      );
      navigate("/login");
    }
  }, [data, error]);
  return (
    <Box>
      <h1>Loggin you in ...</h1>
    </Box>
  );
};
