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
              style={{ width: 38, height: 9, margin: "0 10px 6px" }}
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
              style={{ width: 44, height: 9, margin: "0 10px 6px" }}
            />
            <div className="nav-links">
              <span className="skel-bar skel-nav-item" />
              <span className="skel-bar skel-nav-item" />
            </div>
          </div>
        </div>

        <div className="spacer" />
        <div className="sidebar-footer">
          <div className="who" style={{ display: "grid", gap: 6 }}>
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
                style={{ width: 112, height: 10, marginBottom: 10 }}
              />
              <span
                className="skel-bar"
                style={{ width: 200, height: 32, marginBottom: 10 }}
              />
              <span
                className="skel-bar"
                style={{ width: 320, maxWidth: "100%", height: 14 }}
              />
            </div>
          </div>

          <div className="stat-strip kpi-uneven">
            <div className="stat-cell stat-featured">
              <span className="skel-bar" style={{ width: "64%", height: 10 }} />
              <span
                className="skel-bar"
                style={{ width: 52, height: 48, marginTop: 14 }}
              />
              <span
                className="skel-bar"
                style={{ width: "70%", height: 11, marginTop: 10 }}
              />
            </div>
            {[0, 1, 2].map((idx) => (
              <div className="stat-cell" key={idx}>
                <span
                  className="skel-bar"
                  style={{ width: "68%", height: 10 }}
                />
                <span
                  className="skel-bar"
                  style={{ width: 44, height: 24, marginTop: 10 }}
                />
                <span
                  className="skel-bar"
                  style={{ width: "58%", height: 11, marginTop: 10 }}
                />
              </div>
            ))}
          </div>

          <span
            className="skel-bar"
            style={{ width: 136, height: 11, margin: "30px 0 10px" }}
          />
          <div className="sheet">
            <div className="sheet-head-row">
              <span className="skel-bar" style={{ width: 120, height: 10 }} />
              <span className="skel-bar" style={{ width: 48, height: 10 }} />
            </div>
            {[0, 1, 2].map((idx) => (
              <div className="sheet-row skel-sheet-row" key={idx}>
                <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 7 }}>
                  <span
                    className="skel-bar"
                    style={{ width: `${52 - idx * 8}%`, height: 15 }}
                  />
                  <span
                    className="skel-bar"
                    style={{ width: `${38 + idx * 6}%`, height: 12 }}
                  />
                </div>
                <span className="skel-bar" style={{ width: 92, height: 26 }} />
              </div>
            ))}
          </div>

          <span
            className="skel-bar"
            style={{ width: 84, height: 11, margin: "30px 0 10px" }}
          />
          <div className="sheet">
            <div className="sheet-head-row">
              <span className="skel-bar" style={{ width: 116, height: 10 }} />
              <span className="skel-bar" style={{ width: 68, height: 10 }} />
            </div>
            {[0, 1].map((idx) => (
              <div className="sheet-row skel-sheet-row" key={idx}>
                <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 7 }}>
                  <span
                    className="skel-bar"
                    style={{ width: `${46 + idx * 10}%`, height: 15 }}
                  />
                  <span
                    className="skel-bar"
                    style={{ width: `${34 + idx * 8}%`, height: 12 }}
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
