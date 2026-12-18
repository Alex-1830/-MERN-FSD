import axiosClient from "./axiosClient";

export const createRequest = async (data) => {
  const response = await axiosClient.post("/requests", data);
  return response.data;
};

export const getMyRequests = async () => {
  const response = await axiosClient.get("/requests/my");
  return response.data;
};

export const getAllRequests = async (status = "") => {
  const response = await axiosClient.get("/requests", {
    params: status ? { status } : {},
  });
  return response.data;
};

export const getRequestById = async (id) => {
  const response = await axiosClient.get(`/requests/${id}`);
  return response.data;
};

export const updateRequest = async (id, data) => {
  const response = await axiosClient.patch(`/requests/${id}`, data);
  return response.data;
};

export const submitRequest = async (id) => {
  const response = await axiosClient.patch(`/requests/${id}/submit`);
  return response.data;
};

export const discardRequest = async (id) => {
  const response = await axiosClient.delete(`/requests/${id}`);
  return response.data;
};

export const cancelRequest = async (id) => {
  const response = await axiosClient.patch(`/requests/${id}/cancel`);
  return response.data;
};

export const updateRequestStatus = async (id, data) => {
  const response = await axiosClient.patch(
    `/requests/${id}/status`,
    data
  );
  return response.data;
};