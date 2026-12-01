import { useCallback, useEffect, useState } from "react";
import { supabase, IS_SUPABASE } from "./supabase.js";

// Customer photo gallery. Live: Supabase table "gallery". Demo (no database): this browser only.
const KEY = "natasweswi.demo.gallery.v1";
const demoRead = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};
const demoWrite = (list) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
};

export async function fetchGallery({ admin = false } = {}) {
  if (!IS_SUPABASE) {
    const all = demoRead();
    return { photos: admin ? all : all.filter((p) => p.visible), error: null };
  }
  let q = supabase.from("gallery").select("*").order("sort", { ascending: false });
  if (!admin) q = q.eq("visible", true);
  const { data, error } = await q;
  return error ? { photos: [], error: error.message } : { photos: data, error: null };
}

export async function addGalleryPhoto({ image_url, caption = "" }) {
  if (!IS_SUPABASE) {
    const all = demoRead();
    all.unshift({ id: String(Date.now() + Math.random()), image_url, caption, visible: true, sort: Date.now() });
    return demoWrite(all) ? {} : { error: "This browser is out of space for demo photos." };
  }
  const { error } = await supabase.from("gallery").insert({ image_url, caption, sort: Date.now() });
  return error ? { error: error.message } : {};
}

export async function updateGalleryPhoto(id, patch) {
  if (!IS_SUPABASE) {
    demoWrite(demoRead().map((p) => (p.id === id ? { ...p, ...patch } : p)));
    return {};
  }
  const { error } = await supabase.from("gallery").update(patch).eq("id", id);
  return error ? { error: error.message } : {};
}

export async function deleteGalleryPhoto(id) {
  if (!IS_SUPABASE) {
    demoWrite(demoRead().filter((p) => p.id !== id));
    return {};
  }
  const { error } = await supabase.from("gallery").delete().eq("id", id);
  return error ? { error: error.message } : {};
}

export function useGallery({ admin = false } = {}) {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    const r = await fetchGallery({ admin });
    setPhotos(r.photos);
    setError(r.error || "");
    setLoading(false);
  }, [admin]);

  useEffect(() => { reload(); }, [reload]);
  return { photos, loading, error, reload };
}
