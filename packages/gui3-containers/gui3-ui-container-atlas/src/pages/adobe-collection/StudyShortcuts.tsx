import { Icon } from "../../components/Icon";
import { ProductMark } from "./ProductMark";
import { studies, resolveExample, type Study } from "./collection-model";

function StudySketch({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 48"
      className={`ac-study-sketch ac-sketch-${id}`}
    >
      {id === "bars" ? (
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M10 26Q20 8 28 16T49 12" />
          <path d="M25 12L33 20" opacity=".55" />
          <rect x="9" y="24" width="4" height="4" fill="currentColor" />
          <rect x="26.5" y="14" width="4" height="4" fill="currentColor" />
          <rect x="47.5" y="10" width="4" height="4" fill="currentColor" />
          <rect x="17" y="31" width="28" height="8" rx="3" />
          <path d="M22 35h4m3 0h5m4 0h3" />
        </g>
      ) : id === "properties" ? (
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="10" y="7" width="40" height="34" rx="3" />
          <path d="M10 14h40M15 20h9m-9 6h7m-7 7h11" />
          <rect x="31" y="18" width="13" height="5" rx="1" />
          <path d="M34 20.5h6M30 27h14M30 34h14" />
          <circle cx="34" cy="27" r="2" fill="currentColor" />
          <circle cx="40" cy="34" r="2" fill="currentColor" />
        </g>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="8" y="8" width="28" height="26" rx="2" />
          <path d="M12 14h15M12 20h11m5-2 3 2-3 2M12 27h12" />
          <rect
            x="31"
            y="22"
            width="19"
            height="16"
            rx="2"
            fill="var(--ac-sketch-bg)"
          />
          <path d="M35 27h10m-10 5h7" />
        </g>
      )}
    </svg>
  );
}

export function StudyShortcuts({ onStudy }: { onStudy: (s: Study) => void }) {
  return (
    <section className="ac-studies" aria-labelledby="ac-studies-title">
      <h2 id="ac-studies-title">Comparative studies</h2>
      <div className="ac-study-grid">
        {studies
          .filter((s) => resolveExample(s.left) && resolveExample(s.right))
          .slice(0, 3)
          .map((study) => (
            <button
              key={study.id}
              className="ac-study-card"
              onClick={() => onStudy(study)}
              aria-label={`Compare ${study.title.toLowerCase()}`}
            >
              <div className="ac-study-card-head">
                <StudySketch id={study.id} />
                <span className="ac-mark-pair">
                  <ProductMark product={study.left.nodeId.split(".")[0]} />
                  <ProductMark product={study.right.nodeId.split(".")[0]} />
                </span>
              </div>
              <strong>{study.title}</strong>
              <span className="ac-study-question">{study.description}</span>
              <Icon name="diff" className="ac-study-action" />
            </button>
          ))}
      </div>
    </section>
  );
}
