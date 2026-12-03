import { useCallback } from "react";
import { useAuth } from "../context/Auth.jsx";
import { listWorkspace } from "../services/workspace.js";
import useRequest from "./useRequest.js";

export default function useWorkspace() {
  const { user } = useAuth();
  const uid = user?.uid;
  const load = useCallback(() => listWorkspace(uid), [uid]);
  return { ...useRequest(load), uid };
}
