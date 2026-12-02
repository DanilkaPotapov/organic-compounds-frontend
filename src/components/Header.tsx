import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { useOrganic } from "../state/organicCompounds";
interface Props {
  overlay?: boolean;
}
export default function Header({ overlay = false }: Props) {
  const { user, mock } = useOrganic((s) => s);
  const [open, setOpen] = useState(false);
  return (
    <header
      className={`organic-header ${overlay ? "organic-header--overlay" : ""}`}
    >
      <Link to="/organic_compounds/grid" className="organic-brand">
        <span className="organic-brand__mark">OC</span>
        <span>
          <strong>Organic Compounds</strong>
          <small>Органические соединения</small>
        </span>
      </Link>
      <button
        className="settings-button"
        aria-label="Настройки"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="settings" />
      </button>
      {open && (
        <section className="settings-panel" aria-label="Настройки просмотра">
          <strong>{user?.name ?? "Режим гостя"}</strong>
          <p>Органические соединения · ЛР6</p>
          <p>
            {mock
              ? "Локальная коллекция"
              : "Веб-сервис органических соединений"}
          </p>
          <button onClick={() => setOpen(false)}>Закрыть</button>
        </section>
      )}
    </header>
  );
}
