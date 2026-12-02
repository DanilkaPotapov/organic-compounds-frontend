import { useEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import axios from "axios";
import Header from "./components/Header";
import Icon from "./components/Icon";
import GridPage from "./pages/GridPage";
import FeedPage from "./pages/FeedPage";
import ChemistLogin from "./pages/ChemistLogin";
import AddOrganicCompound from "./pages/AddOrganicCompound";
import {
  clearError,
  listOrganicCompounds,
  setCarbonFilter,
  setChemist,
  useOrganic,
  useOrganicDispatch,
} from "./state/organicCompounds";

const root = "/organic_compounds";
export default function App() {
  const { pathname } = useLocation(),
    navigate = useNavigate(),
    dispatch = useOrganicDispatch();
  const { user, carbonFilter, items, pending, error, mock } = useOrganic(
    (s) => s,
  );
  const [leaving, setLeaving] = useState(false),
    [notice, setNotice] = useState("");
  const feed = pathname.includes("/feed");
  useEffect(() => {
    window.scrollTo(0, 0);
    setNotice("");
    dispatch(clearError());
    if (pathname.endsWith("/grid"))
      void dispatch(
        listOrganicCompounds({ filter: carbonFilter, guest: !user }),
      );
  }, [pathname, carbonFilter, user, dispatch]);
  async function logout() {
    setLeaving(true);
    try {
      await axios.post(
        "/api/users/logout",
        {},
        { withCredentials: true, timeout: 10000 },
      );
      dispatch(setChemist(null));
      navigate(root + "/grid");
    } catch {
      setNotice("Не удалось выйти. Повторите запрос.");
    } finally {
      setLeaving(false);
    }
  }
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    "bottom-nav__item " + (isActive ? "is-active" : "");
  return (
    <div className={"organic-app " + (feed ? "organic-app--feed" : "")}>
      <Header overlay={feed} />
      {(notice || error) && (
        <p className="lab-notice" role="alert">
          {notice || error}
        </p>
      )}
      <Routes>
        <Route
          path={root + "/grid"}
          element={
            <GridPage
              compounds={items}
              carbonCount={carbonFilter}
              onFilter={(v) => dispatch(setCarbonFilter(v))}
            />
          }
        />
        <Route path={root + "/feed/:id?"} element={<FeedPage />} />
        <Route
          path={root + "/login"}
          element={user ? <Navigate to={root + "/grid"} /> : <ChemistLogin />}
        />
        <Route path={root + "/add"} element={<AddOrganicCompound />} />
        <Route path="*" element={<Navigate to={root + "/grid"} replace />} />
      </Routes>
      {mock && (feed || pathname.endsWith("/grid")) && (
        <span className="offline-label">Локальная коллекция</span>
      )}
      <nav className="bottom-nav navbar" aria-label="Основная навигация">
        <NavLink to={root + "/feed"} className={linkClass}>
          <Icon name="feed" />
          Лента
        </NavLink>
        {user ? (
          <NavLink to={root + "/add"} className={linkClass}>
            <Icon name="plus" />
            Добавление
          </NavLink>
        ) : (
          <button className="bottom-nav__item" disabled>
            <Icon name="plus" />
            Добавление
          </button>
        )}
        <NavLink to={root + "/grid"} className={linkClass}>
          <Icon name="grid" />
          Плитка
        </NavLink>
        {user ? (
          <button className="bottom-nav__item" onClick={logout}>
            <Icon name="user" />
            Выход
          </button>
        ) : (
          <NavLink to={root + "/login"} className={linkClass}>
            <Icon name="user" />
            Вход
          </NavLink>
        )}
      </nav>
      {!!(pending || leaving) && (
        <div className="lab-wait" role="status">
          <span className="spinner-border" />
          <span>Загрузка…</span>
        </div>
      )}
    </div>
  );
}
