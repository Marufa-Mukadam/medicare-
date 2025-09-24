import { Box, Button, Typography } from "@mui/material";

import { useResetPassword } from "../util/queries/authQueries";
import { useNavigate, useParams } from "react-router-dom";
import { useRef } from "react";
import { toastError, toastSuccess } from "../util/toast";
import { InputValue } from "../components/input";
import LockOutlineIcon from "@mui/icons-material/LockOutline";

export const ResetPassword = () => {
  const navigate = useNavigate();
  const resetPassword = useResetPassword();
  const passwordRef = useRef<HTMLInputElement>(null);
  // const [_buttonClicked, setButtonClicked] = useState(false);
  const { token } = useParams();

  const handleResetPassword = async () => {
   // setButtonClicked(true);
    if (token && passwordRef.current?.value) {
      resetPassword.mutate(
        { token, newPassword: passwordRef.current.value },
        {
          onSuccess: () => {
            toastSuccess("Password updated successfully,please login");
            navigate("/login");
          },
          onError: (error: any) => {
            if (error?.response.status === 401) {
              toastError("Link expired");
              navigate("/signup");
            } else {
              toastError("Account updation failed");
              navigate("/signup");
            }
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
        sx={{
          width: {
            xs: "90%",
            sm: "75%",
            md: "50%",
            lg: "40%",
            xl: "27%",
          },
          height: "30%",
        }}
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
            Reset password
          </Typography>

          <InputValue
            text="New Password"
            inputRef={passwordRef}
            placeHolder="Enter your new password"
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
            onClick={handleResetPassword}
          >
            Create Account
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
