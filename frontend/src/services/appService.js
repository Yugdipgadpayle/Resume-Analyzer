import { api } from "./api";

export const authService = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  profile: () => api.get("/auth/profile")
};

export const resumeService = {
  list: () => api.get("/resume"),
  upload: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
  },
  analyze: (payload) => api.post("/resume/analyze", payload)
};

export const jdService = {
  list: () => api.get("/jd"),
  create: (payload) => api.post("/jd/create", payload),
  analyze: (payload) => api.post("/jd/analyze", payload)
};

export const atsService = {
  reports: () => api.get("/ats/reports"),
  download: (id) => api.get(`/ats/reports/${id}/download`, { responseType: "blob" })
};

export const dashboardService = {
  stats: () => api.get("/dashboard/stats")
};

export const coverLetterService = {
  generate: (payload) => api.post("/coverletter/generate", payload)
};
