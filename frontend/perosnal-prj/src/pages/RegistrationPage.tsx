import { InputValue } from "../components/input";
import { Box, Button, Typography } from "@mui/material";
import { OAuthRegistration } from "../components/oAuth";
import { useRef } from "react";
import { useSignUpUser } from "../util/queries/authQueries";
import { useNavigate } from "react-router-dom";
import { toastError, toastSuccess } from "../util/toast";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlineIcon from "@mui/icons-material/LockOutline";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
function RegistrationPage() {
  const navigate = useNavigate();
  //  const [signUpClicked, setSignUpClicked] = useState(false);
  const userNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const loginUserMutation = useSignUpUser();

  const handleSignUp = () => {
    // Handle sign up logic here
    // console.log("Sign Up clicked", signUpClicked);
    // setSignUpClicked(true);
    // console.log("Sign Up clicked", signUpClicked);

    if (userNameRef.current && emailRef.current && passwordRef.current) {
      loginUserMutation.mutate(
        {
          name: userNameRef.current.value,
          email: emailRef.current.value,
          pass: passwordRef.current.value,
        },
        {
          onSuccess: () => {
            toastSuccess("Activation link sent to your email!");

            navigate("/");
          },
          onError: (error: any) => {
            toastError(`Sign up failed: ${error.response.data.error.message}`);
          },
        }
      );
    }
  };
  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",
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
        sx={{ pb: "10px" }}
      >
        <Box
          sx={{
            paddingTop: "30px",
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
            Create account
          </Typography>

          <InputValue
            text="Name"
            inputRef={userNameRef}
            placeHolder="John Doe"
            startAdornmentIcon={<AccountCircleOutlinedIcon />}
          />
          <InputValue
            text="Email"
            inputRef={emailRef}
            placeHolder="you@example.com"
            startAdornmentIcon={<EmailOutlinedIcon />}
          />
          <InputValue
            text="Password"
            inputRef={passwordRef}
            placeHolder="Create a strong password"
            startAdornmentIcon={<LockOutlineIcon />}
          />

          <Button
            variant="contained"
            sx={{
              height: "50px",
              fontSize: "20px",
              backgroundColor: "#111827",
              mt: "10px",
              textTransform: "none",
            }}
            onClick={handleSignUp}
          >
            Create Account
          </Button>
          {/*google oauth sign in*/}
          <OAuthRegistration
            altText="Already have an account?"
            linkToText="Sign In"
            linkToPath="/login"
          />
        </Box>
      </Box>
    </Box>
  );
}

export default RegistrationPage;
