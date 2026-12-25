
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getApplications = async () => {
  const response = await API.get("/applications");
  return response.data;
};

export const createApplication = async (applicationData) => {
  const response = await API.post("/applications", applicationData);
  return response.data;
};

export const updateApplication = async (id, applicationData) => {
  const response = await API.put(`/applications/${id}`, applicationData);
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await API.delete(`/applications/${id}`);
  return response.data;
};

export default API;
