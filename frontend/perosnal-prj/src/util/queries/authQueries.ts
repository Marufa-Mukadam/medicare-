import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import axiosInstance from "../axiosInstance";
import { toastError, toastSuccess } from "../toast";

type SignUpCredentials = {
  name: string;
  email: string;
  pass: string;
};

type loginCredentials = {
  email: string;
  password: string;
};

const signUpUser = async (credentials: SignUpCredentials) => {
  const response = await axios.post(
    "http://localhost:3000/auth/signup",
    credentials
  );

  return response.data;
};
export function useSignUpUser(options?: any) {
  return useMutation<unknown, unknown, SignUpCredentials>({
    mutationFn: signUpUser,
    ...options,
  });
}

const activateAccount = async (data: { token: string }) => {
  const response = await axios.post(
    "http://localhost:3000/auth/activate-account",
    {},
    {
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
    }
  );

  return response.data;
};

export function useActivateAccount() {
  return useMutation<unknown, unknown, { token: string }>({
    mutationFn: activateAccount,

    onSuccess: () => {
      toastSuccess("Account created successfully,please login");

      setTimeout(() => {
        window.close();
      }, 2000);
    },
    onError: (error: any) => {
      if (error?.response.status === 401) {
        toastError("Link expired");
        setTimeout(() => {
          window.close();
        }, 2000);
      } else {
        toastError("Account creation failed");
        setTimeout(() => {
          window.close();
        }, 2000);
      }
    },
  }); // merge any passed-in overrides
}

const activateDrAccount = async (data: { token: string }) => {
  const response = await axios.post(
    "http://localhost:3000/auth/dr-activate-account",
    {},
    {
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
    }
  );

  return response.data;
};

export function useActivateDrAccount() {
  return useMutation<unknown, unknown, { token: string }>({
    mutationFn: activateDrAccount,

    onSuccess: () => {
      toastSuccess("Account created successfully,please login");
      setTimeout(() => {
        window.close();
      }, 2000);
    },
    onError: (error: any) => {
      if (error?.response.status === 401) {
        toastError("Link expired");
        setTimeout(() => {
          window.close();
        }, 2000);
      } else {
        toastError("Account creation failed");
        setTimeout(() => {
          window.close();
        }, 2000);
      }
    },
  });
}

const forgotPasswordLink = async (data: { email: string }) => {
  const { email } = data;
  const response = await axios.post(
    "http://localhost:3000/auth/forgot-password-link",
    { email }
  );
  response.data;
};
export function useForgotPasswordLink(options?: any) {
  return useMutation<unknown, unknown, { email: string }>({
    mutationFn: forgotPasswordLink,
    ...options,
  });
}

const resetPassword = async (data: { token: string; newPassword: string }) => {
  const { token, newPassword } = data;
  const response = await axios.post(
    "http://localhost:3000/auth/reset-password",
    { newPassword },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  response.data;
};

export function useResetPassword(options?: any) {
  return useMutation<unknown, unknown, { token: string; newPassword: string }>({
    mutationFn: resetPassword,
    ...options,
  });
}

const loginUser = async (credentials: loginCredentials) => {
  const response = await axios.post(
    "http://localhost:3000/auth/login-password",
    credentials,
    {
      withCredentials: true,
    }
  );
  return response.data;
};
export function useloginUser(options?: any) {
  return useMutation<unknown, unknown, loginCredentials>({
    mutationFn: loginUser,
    ...options,
  });
}

const logoutUser = async () => {
  const response = await axiosInstance.post(
    "auth/logout",
    {},
    {
      withCredentials: true,
    }
  );
  return response.data;
};
export const useLogoutUser = (options?: any) => {
  return useMutation<unknown, unknown, unknown>({
    mutationFn: logoutUser,
    ...options,
  });
};

const bookSlot = async ({slotId}:{slotId: number}) => {
  const response = await axiosInstance.post(
    "reservation/book-slot",
    { slotId },
    { withCredentials: true }
  );
  return response.data;
};

export const useBookSlot = () => {
  return useMutation<unknown, unknown, { slotId: number }>({
    mutationFn: bookSlot,
    onSuccess: () => {
      toastSuccess("slot booked successfully");
    },
    onError: (err:any) => {
      console.log(err?.response.data.error.message)
      toastError(err?.response.data.error.message ||"some error occured while booking the slot");
    },
  });
};
export const getAppointments = async () => {
  const response = await axiosInstance.get("reservation/get-booked-slots", {
    withCredentials: true,
  });
  return response.data;
};

const testRoute = async (creds: { test: string }) => {
  const res = await axiosInstance.post("/auth/test", creds, {
    withCredentials: true,
  });
  return res.data;
};
export function useTestRoute(options?: any) {
  return useMutation<unknown, unknown, { test: string }>({
    mutationFn: testRoute,
    ...options,
  });
}

//fetch functions
export const googleLogin = async () => {
  console.log("in");
  const response = await axios.get("http://localhost:3000/auth/accessToken", {
    withCredentials: true,
  });
  return response.data;
};

export const getUserChats = async (id: number) => {
  const response = await axiosInstance.get(
    `/chats/user/get-chat-of-appointment/${id}`,
    {
      withCredentials: true,
    }
  );
  return response.data;
};

export const getAvailableDrAppointmentsSlots = async ({
  name,
  cardiology,
}: {
  name?: string;
  cardiology?: string;
}) => {
  const response = await axiosInstance.get(
    `/slots/get-availabledr-slots?searchByName=${
      name ? name : ""
    }&filterBySpeciality=${cardiology ? cardiology : ""}`,
    {
      withCredentials: true,
    }
  );
  console.log(response.data, "data in api");
  return response.data;
};
