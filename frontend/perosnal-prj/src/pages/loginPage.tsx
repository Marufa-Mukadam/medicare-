import { InputValue } from "../components/input";
import { Box, Button, Typography } from "@mui/material";
import { OAuthRegistration } from "../components/oAuth";
import { useRef } from "react";
import {
  useForgotPasswordLink,
  useloginUser,
} from "../util/queries/authQueries";
import { toastError, toastSuccess } from "../util/toast";
import { Link, useNavigate } from "react-router-dom";
import type { loginResponse } from "../util/Data Types/auth";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlineIcon from "@mui/icons-material/LockOutline";
import { store } from "../util/redux/store";
import { setAccessToken, setRole } from "../util/redux/slice";

function LoginPage() {
  const navigate = useNavigate();
  const loginUser = useloginUser();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  // const [_signUpClicked, setSignUpClicked] = useState(false);
  const resetLink = useForgotPasswordLink();
  const handleLogin = () => {
    // Handle sign up logic here
    //   setSignUpClicked(true);

    if (emailRef.current?.value && passwordRef.current?.value) {
      loginUser.mutate(
        {
          email: emailRef.current.value,
          password: passwordRef.current.value,
        },
        {
          onSuccess: (data: unknown) => {
            const loginData = data as loginResponse;
            store.dispatch(setAccessToken(loginData.accessToken));
            store.dispatch(setRole(loginData.role));
            // console.log(loginData);
            // localStorage.setItem("accessToken", loginData.accessToken);
            // localStorage.setItem("role", loginData.role);
            toastSuccess("Login successfull");
            navigate("/dashboard");
          },
          onError: (error: any) => {
            console.log(error.response.data.error.message);
            toastError(`login failed : Invalid credentials`);
          },
        }
      );
    }
  };

  const handleForgotPassword = () => {
    console.log(emailRef.current?.value);

    if (emailRef.current?.value) {
      resetLink.mutate(
        {
          email: emailRef.current.value,
        },
        {
          onSuccess: () => {
            toastSuccess("Reset link sent to your email!");

            navigate("/");
          },
          onError: (error: any) => {
            toastError(
              `Failed to send reset link: ${error.response.data.error.message}`
            );
          },
        }
      );
    } else {
      toastError("Please enter your email to reset password");
    }
  };

  return (
    <Box
      sx={{
        width: "100%", // full width
        height: "100vh", // full viewport height
        backgroundColor: "#F8F9FA",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Box
        display={"flex"}
        borderRadius={3}
        boxShadow={10}
        bgcolor={"#ffffff"}
        sx={{
          width: {
            xs: "100%",
            sm: "85%",
            md: "60%",
            lg: "40%",
            xl: "30%",
          },
          pb: "5px",
        }}
      >
        <Box
          sx={{
            paddingTop: "40px",
            paddingRight: "40px",
            pl: "40px",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <Typography
            sx={{ fontSize: "32px", textAlign: "center", fontWeight: "bold" }}
          >
            Welcome Back
          </Typography>

          <InputValue
            text="Email Address"
            inputRef={emailRef}
            placeHolder="you@example.com"
            startAdornmentIcon={<EmailOutlinedIcon />}
          />
          <InputValue
            text="Password"
            inputRef={passwordRef}
            placeHolder="Enter your password"
            startAdornmentIcon={<LockOutlineIcon />}
          />

          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Link
              to={""}
              style={{ textDecoration: "none" }}
              onClick={handleForgotPassword}
            >
              <Typography
                sx={{
                  fontSize: "17px",
                  color: "#6c7380ff",
                  fontWeight: 450,
                }}
              >
                Forgot password?
              </Typography>
            </Link>
          </Box>
          <Button
            type="submit"
            variant="contained"
            sx={{
              height: "50px",
              fontSize: "20px",
              backgroundColor: "#111827",
              textTransform: "none",
            }}
            onClick={handleLogin}
          >
            Login
          </Button>

          {/*google oauth sign in*/}
          <OAuthRegistration
            altText="Need an account?"
            linkToText="Sign up"
            linkToPath="/signup"
          />
        </Box>
      </Box>
    </Box>
  );
}

export default LoginPage;
