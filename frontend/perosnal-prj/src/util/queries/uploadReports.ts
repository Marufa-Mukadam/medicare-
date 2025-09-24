import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";
import { toastError, toastSuccess } from "../toast";

const uploadReport = async (data: { reports: File[]; drId: string }) => {
  const formData = new FormData();

  data.reports.forEach((file) => {
    formData.append("reports", file); // multiple files under same field
  });

  formData.append("drId", data.drId);

  const res = await axiosInstance.post("report/upload-report", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};
export function useUploadReport() {
  return useMutation<unknown, unknown, { reports: File[]; drId: string }>({
    mutationFn: uploadReport,
    onSuccess: () => {
      toastSuccess("report uploaded successfully");
    },
    onError: (err: any) => {
      console.log(err?.response.data.error.message);
      toastError(
        err?.response.data.error.message ||
          "some error occured while booking the slot"
      );
    },
  });
}

export const getReports = async () => {
  const response = await axiosInstance.get("report/get-reports", {
    withCredentials: true,
  });
  return response.data;
};

const updateReport = async (data: { id: string; doctorId: number }) => {
  const res = await axiosInstance.put(
    `report/update-report/${data.id}`,
    { doctorId: data.doctorId },
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return res.data;
};

export function useUpdateReport() {
  const queryClient = useQueryClient(); // ✅ this gives you queryClient instance

  return useMutation<unknown, unknown, { id: string; doctorId: number }>({
    mutationFn: updateReport,
    onSuccess: () => {
      toastSuccess("report updated successfully");
      queryClient.invalidateQueries({ queryKey: ["getReports"] });
    },
    onError: (err: any) => {
      console.log(err?.response.data.error.message);
      toastError(
        err?.response.data.error.message ||
          "some error occured while updating report"
      );
    },
  });
}

const deleteReport = async (data: { id: number }) => {
  const res = await axiosInstance.delete(
    `/report/delete-report/${data.id}`,

    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return res.data;
};

export function useDeleteReport() {
  const queryClient = useQueryClient(); // ✅ this gives you queryClient instance

  return useMutation<unknown, unknown, { id: number }>({
    mutationFn: deleteReport,
    onSuccess: () => {
      toastSuccess("report deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["getReports"] });
    },
    onError: (err: any) => {
      console.log(err?.response.data.error.message);
      toastError(
        err?.response.data.error.message ||
          "some error occured while updating report"
      );
    },
  });
}
