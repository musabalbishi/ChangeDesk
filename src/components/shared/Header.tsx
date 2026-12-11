const Header = () => {
  return (
    <header className="topbar">
      <div className="crumb">
        Workspace <span>/</span> Change requests
      </div>
      <div className="top-right">
        <span className="local-pill">
          <i /> Saved on this device
        </span>
        <span className="avatar">ME</span>
      </div>
    </header>
  );
};

export default Header;
