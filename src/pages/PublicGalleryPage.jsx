import { useCallback } from "react";
import { useParams } from "react-router-dom";
import DeliveryGallery from "../components/DeliveryGallery.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import useRequest from "../hooks/useRequest.js";
import { getPublicGallery } from "../services/workspace.js";

export default function PublicGalleryPage() {
  const { id } = useParams();
  const load = useCallback(() => getPublicGallery(id), [id]);
  const { data, loading, error, retry } = useRequest(load);
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} retry={retry} />;
  return <DeliveryGallery title={data.title} photoIds={data.photoIds} />;
}
