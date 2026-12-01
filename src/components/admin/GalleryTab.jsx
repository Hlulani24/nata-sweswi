import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Eye, EyeOff } from "lucide-react";
import { useGallery, addGalleryPhoto, updateGalleryPhoto, deleteGalleryPhoto } from "../../lib/gallery.js";
import { uploadProductImage } from "../../lib/images.js";

export default function GalleryTab({ notify }) {
  const { photos, loading, error, reload } = useGallery({ admin: true });
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  async function onFiles(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    let done = 0;
    for (const f of files) {
      try {
        const url = await uploadProductImage(f);
        const r = await addGalleryPhoto({ image_url: url });
        if (r.error) throw new Error(r.error);
        done++;
      } catch (err) {
        notify(err.message || "Upload failed.", "error");
      }
    }
    setBusy(false);
    if (done) notify(done === 1 ? "Photo added." : `${done} photos added.`);
    reload();
  }

  async function saveCaption(p, caption) {
    if (caption === (p.caption || "")) return;
    const r = await updateGalleryPhoto(p.id, { caption });
    r.error ? notify(r.error, "error") : notify("Caption saved.");
    reload();
  }

  async function toggle(p) {
    const r = await updateGalleryPhoto(p.id, { visible: !p.visible });
    r.error ? notify(r.error, "error") : notify(p.visible ? "Hidden from the website." : "Showing on the website.");
    reload();
  }

  async function remove(p) {
    if (!window.confirm("Delete this photo permanently? This can't be undone.")) return;
    const r = await deleteGalleryPhoto(p.id);
    r.error ? notify(r.error, "error") : notify("Photo deleted.");
    reload();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Customer gallery</h2>
          <p className="mt-1 text-sm text-bone/60">Photos here show on the website's Customers page.</p>
        </div>
        <button onClick={() => input.current?.click()} disabled={busy} className="btn-sun !py-3 disabled:opacity-60">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <ImagePlus size={17} />} Add photos
        </button>
        <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
      </div>

      {error && <p role="alert" className="mt-4 text-sm font-semibold text-ruby">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-bone/50">Loading…</p>
      ) : photos.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-white/15 p-10 text-center text-sm text-bone/55">
          No photos yet. Tap “Add photos” and choose one or more from your phone.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
          {photos.map((p) => (
            <div key={p.id} className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] ${p.visible ? "" : "opacity-60"}`}>
              <img src={p.image_url} alt="" className="aspect-square w-full object-cover" loading="lazy" />
              <div className="space-y-2 p-3">
                <input
                  defaultValue={p.caption || ""}
                  onBlur={(e) => saveCaption(p, e.target.value.trim())}
                  placeholder="Caption (optional)"
                  maxLength={80}
                  className="field !py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button onClick={() => toggle(p)} className="btn-ghost flex-1 !px-2 !py-2 text-xs">
                    {p.visible ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Show</>}
                  </button>
                  <button onClick={() => remove(p)} aria-label="Delete photo" className="btn-ghost !px-3 !py-2 text-xs"><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
