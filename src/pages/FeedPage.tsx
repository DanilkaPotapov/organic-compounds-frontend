import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "react-bootstrap/Button";
import {
  useOrganic,
  useOrganicDispatch,
  readOrganicFeed,
  likeOrganicCompound,
  removeOrganicCompound,
} from "../state/organicCompounds";
import CompoundVideo from "../components/CompoundVideo";
import Icon from "../components/Icon";
export default function FeedPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, feed: compound, pending } = useOrganic((s) => s);
  const dispatch = useOrganicDispatch();
  useEffect(() => {
    void dispatch(readOrganicFeed({ id, guest: !user }));
  }, [id, user, dispatch]);
  async function advance() {
    if (!compound) return;
    const r = await dispatch(
      readOrganicFeed({ id: String(compound.id), next: true, guest: !user }),
    );
    if (readOrganicFeed.fulfilled.match(r))
      navigate("/organic_compounds/feed/" + r.payload.item.id);
  }
  async function remove() {
    if (!compound || !window.confirm("Удалить свою карточку?")) return;
    const r = await dispatch(removeOrganicCompound(compound.id));
    if (removeOrganicCompound.fulfilled.match(r))
      navigate("/organic_compounds/grid");
  }
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    setExpanded(false);
  }, [id]);
  if (!compound)
    return (
      <main className="empty-state">
        <h1>{pending ? "Загрузка…" : "Соединение не найдено"}</h1>
        <Link to="/organic_compounds/grid">Открыть плитку</Link>
      </main>
    );
  return (
    <main className="feed-screen">
      <CompoundVideo
        key={compound.id}
        src={compound.videoUrl}
        name={compound.name}
      />
      <div className="feed-shade" />
      <div className="feed-side">
        <button
          disabled={!user || !!pending}
          aria-pressed={!!compound.isLiked}
          onClick={() =>
            dispatch(
              likeOrganicCompound({
                id: compound.id,
                value: compound.isLiked ? 0 : 1,
              }),
            )
          }
          className="feed-likes"
          aria-label={`${compound.likeCount} лайков`}
        >
          <Icon name="heart" />
          <strong>{compound.likeCount}</strong>
        </button>
        <Button
          type="button"
          className="next-button"
          aria-label="Следующее соединение"
          onClick={advance}
        >
          <Icon name="next" />
        </Button>
        <span>Следующее</span>
        {user && !!compound.isOwner && (
          <button className="remove-compound" onClick={remove}>
            Удалить
          </button>
        )}
      </div>
      <section className="feed-copy">
        <span className="feed-family">{compound.family}</span>
        <h1>{compound.name}</h1>
        <p className="feed-formula">{compound.displayFormula}</p>
        <div className="atom-counts">
          <span>
            Атомов C: <b>{compound.carbonCount}</b>
          </span>
          <span>
            Атомов H: <b>{compound.hydrogenCount}</b>
          </span>
        </div>
        <p className={`feed-description ${expanded ? "is-expanded" : ""}`}>
          {compound.shortDescription}
        </p>
        <button
          className="description-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Свернуть" : "Ещё"}
        </button>
      </section>
    </main>
  );
}
