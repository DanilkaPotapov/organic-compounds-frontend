import type { OrganicCompound } from "../types/organicCompound";
import CarbonFilter from "../components/CarbonFilter";
import CompoundCard from "../components/CompoundCard";
import {
  removeOrganicCompound,
  useOrganic,
  useOrganicDispatch,
} from "../state/organicCompounds";
interface Props {
  compounds: OrganicCompound[];

  carbonCount: string;
  onFilter: (value: string) => void;
}
export default function GridPage({
  compounds,

  carbonCount,
  onFilter,
}: Props) {
  const user = useOrganic((s) => s.user),
    dispatch = useOrganicDispatch();
  return (
    <main className="grid-page">
      <div className="page-title">
        <div>
          <span className="eyebrow">СПРАВОЧНИК</span>
          <h1>
            Плитка
            <br />
            соединений
          </h1>
        </div>
        <span className="result-count" aria-live="polite">
          {compounds.length}
        </span>
      </div>
      <CarbonFilter key={carbonCount} value={carbonCount} onApply={onFilter} />
      <section className="compound-grid" aria-label="Органические соединения">
        {compounds.map((compound) => (
          <div key={compound.id}>
            <CompoundCard compound={compound} />
            {user && !!compound.isOwner && (
              <button
                className="card-remove"
                onClick={() => {
                  if (window.confirm("Удалить свою карточку?"))
                    void dispatch(removeOrganicCompound(compound.id));
                }}
              >
                Удалить
              </button>
            )}
          </div>
        ))}
      </section>
      {compounds.length === 0 && (
        <div className="empty-state">
          <strong>Соединений не найдено</strong>
          <p>Измени число атомов C или сбрось фильтр.</p>
        </div>
      )}
    </main>
  );
}
