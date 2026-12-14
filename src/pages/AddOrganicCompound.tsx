import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  useOrganic,
  useOrganicDispatch,
  createOrganicDraft,
  readOrganicDraft,
  publishOrganicCompound,
  removeOrganicCompound,
} from "../state/organicCompounds";
export default function AddOrganicCompound() {
  const { user, draft, draftReady, pending } = useOrganic((s) => s),
    dispatch = useOrganicDispatch(),
    navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const [pickedImage, setPickedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  useEffect(() => {
    if (!pickedImage) { setPreviewUrl(""); return; }
    const url = URL.createObjectURL(pickedImage);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pickedImage]);
  useEffect(() => {
    if (user) void dispatch(readOrganicDraft());
  }, [user, dispatch]);
  if (!user) return <Navigate to="/organic_compounds/login" replace />;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setNotice("");
    if (!draft) {
      const image = f.get("image") as File,
        video = f.get("video") as File;
      if (Math.max(image.size, video.size) > 20 * 1024 * 1024) {
        setNotice("Каждый файл должен быть не больше 20 МиБ.");
        return;
      }
      const res = await dispatch(
        createOrganicDraft({
          name: String(f.get("name")).trim(),
          image,
          video,
        }),
      );
      if (createOrganicDraft.rejected.match(res))
        void dispatch(readOrganicDraft());
    } else {
      const res = await dispatch(
        publishOrganicCompound({
          id: draft.id,
          fields: {
            shortDescription: String(f.get("description")).trim(),
            carbonCount: Number(f.get("carbon")),
            hydrogenCount: Number(f.get("hydrogen")),
          },
        }),
      );
      if (publishOrganicCompound.fulfilled.match(res))
        navigate("/organic_compounds/feed/" + res.payload.id);
    }
  }
  return (
    <main className="lab-form">
      <h1>Добавление соединения</h1>
      {!draftReady ? (
        <p>
          Получение черновика…{" "}
          <button
            disabled={!!pending}
            onClick={() => dispatch(readOrganicDraft())}
          >
            Повторить
          </button>
        </p>
      ) : (
        <form key={draft?.id ?? "new"} onSubmit={submit}>
          <fieldset disabled={!!pending}>
            {draft ? (
              <>
                <h2>Черновик · {draft.name}</h2>
                {draft.imageUrl && (
                  <img
                    className="draft-img"
                    src={draft.imageUrl}
                    alt={draft.name}
                  />
                )}
                {draft.videoUrl && (
                  <video
                    className="draft-img"
                    src={draft.videoUrl}
                    controls
                    muted
                    playsInline
                  />
                )}
                <label>
                  Описание
                  <textarea name="description" required maxLength={240} />
                </label>
                <label>
                  Количество атомов C
                  <input name="carbon" type="number" min="1" required />
                </label>
                <label>
                  Количество атомов H
                  <input name="hydrogen" type="number" min="1" required />
                </label>
                <button>Опубликовать</button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => dispatch(removeOrganicCompound(draft.id))}
                >
                  Удалить черновик
                </button>
              </>
            ) : (
              <>
                <h2>Новая карточка</h2>
                {previewUrl && <img className="draft-img" src={previewUrl} alt="Выбранное изображение" />}
                <label>
                  Название соединения
                  <input name="name" required maxLength={120} />
                </label>
                <label>
                  Изображение
                  <input
                    type="file"
                    name="image" onChange={event => setPickedImage(event.target.files?.[0] ?? null)}
                    accept="image/png,image/jpeg,image/webp"
                    required
                  />
                </label>
                <label>
                  Видео
                  <input
                    type="file"
                    name="video"
                    accept="video/webm,video/mp4"
                    required
                  />
                </label>
                <button>Далее</button>
              </>
            )}
            {notice && <p role="alert">{notice}</p>}
          </fieldset>
        </form>
      )}
    </main>
  );
}
