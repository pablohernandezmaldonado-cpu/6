import {
  site,
  radio,
  noticiaPrincipal,
  destacadas,
  ultimasNoticias,
  categorias,
  menu,
  contacto,
} from "./content";

export default function Home() {
  return (
    <>
      {/* Franja de despacho — elemento distintivo con coordenadas y hora */}
      <div className="dispatch">
        <div className="wrap dispatch-inner">
          <span>
            {site.coordenadas} — {site.ciudad.toUpperCase()}, {site.region.toUpperCase()}
          </span>
          {radio.enVivo ? (
            <span className="dispatch-live">
              <span className="dot" /> TRANSMITIENDO AHORA · {radio.nombrePrograma.toUpperCase()}
            </span>
          ) : (
            <span>RADIO FUERA DE AIRE</span>
          )}
        </div>
      </div>

      {/* Header */}
      <header className="site-header">
        <div className="wrap header-inner">
          <div className="logo">
            Patagonia<span> al Día</span>
          </div>
          <nav className="main-menu">
            {menu.map((item) => (
              <a key={item.nombre} href={item.href}>
                {item.nombre}
              </a>
            ))}
          </nav>
          <button className="btn-live">
            <span className="dot" /> RADIO EN VIVO
          </button>
        </div>
      </header>

      <main className="wrap">
        {/* Hero: noticia principal + radio */}
        <section className="hero">
          <div>
            <div className="principal-img" aria-label={noticiaPrincipal.imagenAlt} />
            <div className="eyebrow">{noticiaPrincipal.categoria}</div>
            <h1 className="principal-titulo">{noticiaPrincipal.titulo}</h1>
            <p className="principal-bajada">{noticiaPrincipal.bajada}</p>
            <div className="meta">{noticiaPrincipal.fecha}</div>
            <a className="leer-mas" href="#">
              LEER MÁS →
            </a>
          </div>

          <aside className="radio-panel">
            <div className="radio-status">
              <span className="dot" /> {radio.enVivo ? "EN VIVO" : "FUERA DE AIRE"}
            </div>
            <div className="radio-nombre">{radio.nombrePrograma}</div>
            <div className="radio-meta">Con {radio.locutor}</div>
            <button className="play-btn">▶ ESCUCHAR EN VIVO</button>
          </aside>
        </section>

        {/* Banner comercial superior */}
        <div className="ad-slot ad-banner">ESPACIO COMERCIAL — BANNER SUPERIOR (940 × 110)</div>

        {/* Noticias destacadas */}
        <section className="section">
          <h2 className="section-title">
            Noticias destacadas <small>seleccionadas por la redacción</small>
          </h2>
          <div className="grid-3">
            {destacadas.map((n) => {
              const color =
                categorias.find((c) => c.nombre === n.categoria)?.color ?? "#2F4B3C";
              return (
                <article className="card" key={n.titulo}>
                  <div className="card-img" />
                  <div className="card-body">
                    <span className="tag" style={{ background: color }}>
                      {n.categoria}
                    </span>
                    <h3 className="card-title">{n.titulo}</h3>
                    <p className="card-resumen">{n.resumen}</p>
                    <span className="meta">{n.fecha}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Categorías */}
        <section className="section">
          <h2 className="section-title">Secciones</h2>
          <div className="cat-row">
            {categorias.map((c) => (
              <a className="cat-pill" style={{ background: c.color }} href="#" key={c.nombre}>
                {c.nombre}
              </a>
            ))}
          </div>
        </section>

        {/* Publicidad entre noticias */}
        <div className="ad-slot ad-banner">ESPACIO COMERCIAL — PUBLICIDAD ENTRE NOTICIAS</div>

        {/* Últimas noticias */}
        <section className="section">
          <h2 className="section-title">
            Últimas noticias <small>actualizado {noticiaPrincipal.fecha}</small>
          </h2>
          <div className="list-noticias">
            {ultimasNoticias.map((n) => {
              const color =
                categorias.find((c) => c.nombre === n.categoria)?.color ?? "#2F4B3C";
              return (
                <div className="list-item" key={n.titulo}>
                  <span className="meta">
                    {n.hora} · {n.fecha.slice(0, 6)}
                  </span>
                  <div>
                    <span className="tag" style={{ background: color, marginBottom: 6 }}>
                      {n.categoria}
                    </span>
                    <h3 className="card-title">{n.titulo}</h3>
                    <p className="card-resumen">{n.resumen}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div>
            <div className="logo" style={{ marginBottom: 12 }}>
              Patagonia<span> al Día</span>
            </div>
            <p>{site.eslogan}</p>
          </div>
          <div>
            <h4>Contacto</h4>
            <p>{contacto.direccion}</p>
            <p>{contacto.telefono}</p>
            <p>{contacto.email}</p>
          </div>
          <div>
            <h4>Síguenos</h4>
            <p>
              <a href={contacto.facebook}>Facebook</a>
            </p>
            <p>
              <a href={contacto.instagram}>Instagram</a>
            </p>
          </div>
        </div>
        <div className="wrap footer-bottom">
          © {new Date().getFullYear()} Patagonia al Día — {site.region}. Todos los derechos reservados.
        </div>
      </footer>
    </>
  );
}
