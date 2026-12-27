export default function Navbar (){
    return (  
        <header className="navbar">
            <nav className="container navbar-inner" aria-label="Navigasi utama">
            <a className="brand" href="#beranda">
                <svg viewBox="0 0 32 32" aria-hidden="true">
                <path fill="#17704f" d="M27 4C13 4 5 10 5 19c0 5 3 9 8 9 10 0 14-10 14-24Z"/>
                <path fill="#f2b705" d="m18 8-7 10h5l-2 7 8-11h-5l1-6Z"/>
                </svg>
                GREENOVA
            </a>
            <div className="nav-links" id="menu-utama">
                <a href="#energi">Energi</a>
                <a href="#lingkungan">Lingkungan</a>
                <a href="#simulator">Simulator</a>
                <a href="#pengetahuan">Pengetahuan</a>
                <span className="nav-marker" aria-hidden="true"></span>
            </div>
            <button className="icon-button theme-toggle" type="button" aria-label="Aktifkan mode gelap">
                <svg className="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
                <svg className="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>
            </button>
            <button className="icon-button menu-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="menu-utama">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>
            </button>
            </nav>
        </header>
    )
}
