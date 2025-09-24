import { Box } from "@mui/material";

import {
  useActivateAccount,
  useActivateDrAccount,
} from "../util/queries/authQueries";
import { useParams } from "react-router-dom";
import { useEffect, useRef } from "react";

export const ActivateAccount = (prop: any) => {
  const { type } = prop;
  const activateUserRoute = useActivateAccount();
  const activateDoctorRoute = useActivateDrAccount();
  const { token } = useParams();
  const hasCalled = useRef(false);
  useEffect(() => {
    console.log(token && !hasCalled.current);

    if (token && !hasCalled.current && type === "user") {
      hasCalled.current = true;
      activateUserRoute.mutate({ token });
    }
    if (token && !hasCalled.current && type === "doctor") {
      hasCalled.current = true;
      activateDoctorRoute.mutate({ token });
    }
  }, []);
  return (
    <Box>
      <h1>Activating ur account ...</h1>
    </Box>
  );
};
