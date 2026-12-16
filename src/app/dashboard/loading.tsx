export default function DashboardLoading() {
  return (
    <div className="shell" aria-busy="true">
      <span className="sr-only">Loading dashboard</span>

      <aside className="sidebar" aria-hidden="true">
        <div className="sidebar-top">
          <div className="brand-row">
            <span className="skel-bar skel-mark" />
            <span className="brand-text" style={{ flex: 1, gap: 6 }}>
              <span className="skel-bar" style={{ width: "58%", height: 14 }} />
              <span className="skel-bar" style={{ width: "42%", height: 10 }} />
            </span>
          </div>
        </div>

        <div className="nav-groups">
          <div className="nav-group">
            <span
              className="skel-bar"
              style={{ width: 38, height: 10, margin: "0 10px 6px" }}
            />
            <div className="nav-links">
              <span className="skel-bar skel-nav-item" />
              <span className="skel-bar skel-nav-item" />
              <span className="skel-bar skel-nav-item" />
              <span className="skel-bar skel-nav-item" />
            </div>
          </div>
          <div className="nav-group">
            <span
              className="skel-bar"
              style={{ width: 44, height: 10, margin: "0 10px 6px" }}
            />
            <div className="nav-links">
              <span className="skel-bar skel-nav-item" />
              <span className="skel-bar skel-nav-item" />
            </div>
          </div>
        </div>

        <div className="spacer" />
        <div className="sidebar-footer">
          <div style={{ display: "grid", gap: 6 }}>
            <span className="skel-bar" style={{ width: "60%", height: 12 }} />
            <span className="skel-bar" style={{ width: "45%", height: 10 }} />
          </div>
          <span className="skel-bar skel-signout" />
        </div>
      </aside>

      <div className="workspace" aria-hidden="true">
        <main className="main main-skeleton">
          <div className="page-head">
            <div style={{ width: "100%" }}>
              <span
                className="skel-bar"
                style={{ width: 220, height: 30, marginBottom: 10 }}
              />
              <span
                className="skel-bar"
                style={{ width: 420, maxWidth: "100%", height: 14, marginBottom: 12 }}
              />
              <span
                className="skel-bar"
                style={{ width: 520, maxWidth: "100%", height: 14 }}
              />
            </div>
          </div>

          <span
            className="skel-bar"
            style={{ width: 150, height: 15, margin: "32px 0 12px" }}
          />
          <div className="rows">
            {[0, 1].map((idx) => (
              <div className="row skel-row" key={idx}>
                <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 7 }}>
                  <span
                    className="skel-bar"
                    style={{ width: `${46 - idx * 8}%`, height: 15 }}
                  />
                  <span
                    className="skel-bar"
                    style={{ width: `${36 + idx * 6}%`, height: 12 }}
                  />
                </div>
                <span className="skel-bar" style={{ width: 92, height: 14 }} />
              </div>
            ))}
          </div>

          <span
            className="skel-bar"
            style={{ width: 84, height: 15, margin: "32px 0 12px" }}
          />
          <div className="rows">
            {[0, 1].map((idx) => (
              <div className="row skel-row" key={idx}>
                <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 7 }}>
                  <span
                    className="skel-bar"
                    style={{ width: `${42 + idx * 10}%`, height: 15 }}
                  />
                  <span
                    className="skel-bar"
                    style={{ width: `${32 + idx * 8}%`, height: 12 }}
                  />
                </div>
                <span className="skel-bar" style={{ width: 124, height: 12 }} />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
