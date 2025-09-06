import axios from "axios";

const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // <— vacib
});

// interceptor-ı sil: Authorization lazım deyil
export default adminApi;
