import { collectionHome, readComparison, comparisonHash } from "./comparison-route";
import { useRef } from "react";
import { Icon } from "../../components/Icon";
import { CollectionCover } from "./CollectionCover";
import { StudyShortcuts } from "./StudyShortcuts";
import { ContainerDirectory } from "./ContainerDirectory";
import { ComparisonWorkbench } from "./ComparisonWorkbench";
import { studies, type Pair, type OpenSpecimen, type Study } from "./collection-model";
import "./collection.css";

export function AdobeCollection({ onOpen, route, onRouteChange }: {
  onOpen: OpenSpecimen;
  route: string;
  onRouteChange: (hash: string) => void;
}) {
  const requestedPair = readComparison(route);
  const mode = requestedPair ? "compare" : "library";
  const previousPair = useRef<Pair>([studies[0].left, studies[0].right]);
  const pair = requestedPair ?? previousPair.current;
  const comparisonMode = useRef<HTMLButtonElement>(null);
  function selectPair(value: Pair) {
    previousPair.current = value;
    onRouteChange(comparisonHash(value));
  }
  function browseCollection() {
    previousPair.current = pair;
    onRouteChange(collectionHome);
  }
  function showStudy(study: Study) {
    selectPair([study.left, study.right]);
    if (mode !== "compare") {
      requestAnimationFrame(() => {
        comparisonMode.current?.focus({ preventScroll: true });
        comparisonMode.current?.scrollIntoView({ block: "nearest" });
      });
    }
  }
  return (
    <div className="ac-page">
      <div className="ac-page-inner">
        <div className="ac-breadcrumb" aria-label="Collection location">
          <Icon name="library" />
          Collections
          <Icon name="chevron-right" />
          <strong>Adobe</strong>
        </div>
        <CollectionCover onOpen={onOpen} />
        <nav className="ac-mode" aria-label="Adobe collection views">
          <button
            aria-current={mode === "library" ? "page" : undefined}
            onClick={browseCollection}
          >
            <Icon name="library" />
            Browse collection
          </button>
          <button
            ref={comparisonMode}
            aria-current={mode === "compare" ? "page" : undefined}
            onClick={() => selectPair(pair)}
          >
            <Icon name="diff" />
            Compare states
          </button>
        </nav>
        <div hidden={mode !== "library"}>
          <StudyShortcuts onStudy={showStudy} />
          <ContainerDirectory onOpen={onOpen} />
        </div>
        {mode === "compare" && (
          <ComparisonWorkbench
            pair={pair}
            onPair={selectPair}
            onStudy={showStudy}
            onOpen={onOpen}
          />
        )}
      </div>
    </div>
  );
}
