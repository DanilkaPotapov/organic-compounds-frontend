import axios from "axios";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { setChemist, useOrganicDispatch } from "../state/organicCompounds";
import type { UserResponseDto } from "../api/OrganicApi";
export default function ChemistLogin() {
  const dispatch = useOrganicDispatch(),
    navigate = useNavigate();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { data } = await axios.post<UserResponseDto>(
        "/api/users/auth",
        { email: f.get("email"), password: f.get("password") },
        { withCredentials: true, timeout: 10000 },
      );
      dispatch(setChemist(data));
      navigate("/organic_compounds/grid");
    } catch (err) {
      setError(
        axios.isAxiosError(err) && err.response?.status === 401
          ? "Проверьте почту и пароль."
          : "Сервис входа недоступен.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (import.meta.env.MODE === "pages") return <main className="lab-form"><h1>Вход</h1><p>Публичный каталог доступен в режиме гостя. Вход для публикации доступен в локальной сети лаборатории.</p></main>;
  return (
    <main className="lab-form">
      <h1>Вход</h1>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <label>
            Электронная почта
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Пароль
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button>{busy ? "Вход…" : "Войти"}</button>
          {error && <p role="alert">{error}</p>}
        </fieldset>
      </form>
    </main>
  );
}
