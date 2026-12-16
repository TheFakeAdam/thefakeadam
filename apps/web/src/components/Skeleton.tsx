/** Grey placeholder blocks shown while a route's code loads (router `defaultPendingComponent`). */
export function PageSkeleton() {
  return (
    <div className="page-skeleton" aria-busy="true" aria-live="polite">
      <div className="wrap masthead-row">
        <span className="sk" style={{ width: 180, height: 18 }} />
        <span className="sk" style={{ width: 120, height: 36, borderRadius: 999 }} />
      </div>
      <div className="wrap page-skeleton-body">
        <span className="sk" style={{ width: 140, height: 12 }} />
        <span className="sk" style={{ width: "min(100%, 560px)", height: 48 }} />
        <span className="sk" style={{ width: "min(100%, 680px)", height: 14 }} />
        <span className="sk" style={{ width: "min(100%, 620px)", height: 14 }} />
        <span className="sk" style={{ width: "min(100%, 480px)", height: 14 }} />
      </div>
    </div>
  );
}
