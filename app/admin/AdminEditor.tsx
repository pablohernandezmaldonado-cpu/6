"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteData, Noticia, Categoria, MenuItem } from "../../lib/types";

type Tab = "noticias" | "radio" | "categorias" | "menu" | "contacto";

const TABS: { id: Tab; label: string }[] = [
  { id: "noticias", label: "Noticias" },
  { id: "radio", label: "Radio" },
  { id: "categorias", label: "Categorías" },
  { id: "menu", label: "Menú" },
  { id: "contacto", label: "Contacto" },
];

const NOTICIA_VACIA: Noticia = {
  categoria: "Regional",
  titulo: "",
  fecha: "",
  resumen: "",
  hora: "",
};

export default function AdminEditor({ initialData }: { initialData: SiteData }) {
  const router = useRouter();
  const [data, setData] = useState<SiteData>(initialData);
  const [tab, setTab] = useState<Tab>("noticias");
  const [status, setStatus] = useState<
    { type: "idle" } | { type: "saving" } | { type: "ok" } | { type: "error"; msg: string }
  >({ type: "idle" });

  async function handleSave() {
    setStatus({ type: "saving" });
    try {
      const res = await fetch("/api/admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!result.ok) {
        setStatus({ type: "error", msg: result.error || "No se pudo guardar." });
        return;
      }
      setStatus({ type: "ok" });
    } catch {
      setStatus({ type: "error", msg: "No se pudo conectar con el servidor." });
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div className="logo" style={{ color: "var(--glaciar)" }}>
          Patagonia<span> al Día</span> <small style={{ opacity: 0.6, fontWeight: 400 }}>· Panel admin</small>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <a href="/" target="_blank" rel="noreferrer" className="admin-link">
            Ver sitio ↗
          </a>
          <button className="btn-secondary" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </div>

      <div className="admin-body">
        <nav className="admin-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`admin-nav-btn ${tab === t.id ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="admin-panel">
          {tab === "noticias" && <NoticiasTab data={data} setData={setData} />}
          {tab === "radio" && <RadioTab data={data} setData={setData} />}
          {tab === "categorias" && <CategoriasTab data={data} setData={setData} />}
          {tab === "menu" && <MenuTab data={data} setData={setData} />}
          {tab === "contacto" && <ContactoTab data={data} setData={setData} />}
        </div>
      </div>

      <div className="admin-savebar">
        {status.type === "error" && <span className="admin-error">{status.msg}</span>}
        {status.type === "ok" && (
          <span className="admin-ok">Guardado. El sitio se va a actualizar en 1-2 minutos.</span>
        )}
        <button className="btn-save" onClick={handleSave} disabled={status.type === "saving"}>
          {status.type === "saving" ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// NOTICIAS
// ---------------------------------------------------------------
function NoticiasTab({
  data,
  setData,
}: {
  data: SiteData;
  setData: React.Dispatch<React.SetStateAction<SiteData>>;
}) {
  return (
    <div>
      <h2 className="admin-h2">Noticia principal</h2>
      <p className="admin-hint">Esta es la que aparece grande, arriba de todo en la portada.</p>
      <NoticiaForm
        noticia={data.noticiaPrincipal}
        onChange={(n) => setData({ ...data, noticiaPrincipal: n })}
        conBajada
      />

      <h2 className="admin-h2" style={{ marginTop: 36 }}>
        Noticias destacadas
      </h2>
      <p className="admin-hint">Las 3 tarjetas debajo de la noticia principal.</p>
      <NoticiaLista
        items={data.destacadas}
        onChange={(items) => setData({ ...data, destacadas: items })}
      />

      <h2 className="admin-h2" style={{ marginTop: 36 }}>
        Últimas noticias
      </h2>
      <p className="admin-hint">La lista cronológica más abajo en la página.</p>
      <NoticiaLista
        items={data.ultimasNoticias}
        onChange={(items) => setData({ ...data, ultimasNoticias: items })}
        conHora
      />
    </div>
  );
}

function NoticiaLista({
  items,
  onChange,
  conHora,
}: {
  items: Noticia[];
  onChange: (items: Noticia[]) => void;
  conHora?: boolean;
}) {
  function updateAt(i: number, n: Noticia) {
    const copy = [...items];
    copy[i] = n;
    onChange(copy);
  }
  function removeAt(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }
  function add() {
    onChange([...items, { ...NOTICIA_VACIA, hora: conHora ? "" : undefined }]);
  }

  return (
    <div>
      {items.map((n, i) => (
        <div className="admin-card-edit" key={i}>
          <NoticiaForm noticia={n} onChange={(v) => updateAt(i, v)} conHora={conHora} />
          <button className="btn-danger" onClick={() => removeAt(i)}>
            Eliminar esta noticia
          </button>
        </div>
      ))}
      <button className="btn-secondary" onClick={add}>
        + Agregar noticia
      </button>
    </div>
  );
}

function NoticiaForm({
  noticia,
  onChange,
  conBajada,
  conHora,
}: {
  noticia: Noticia;
  onChange: (n: Noticia) => void;
  conBajada?: boolean;
  conHora?: boolean;
}) {
  return (
    <div className="admin-grid">
      <label className="admin-field">
        <span>Categoría</span>
        <input
          value={noticia.categoria}
          onChange={(e) => onChange({ ...noticia, categoria: e.target.value })}
        />
      </label>
      <label className="admin-field">
        <span>Fecha</span>
        <input value={noticia.fecha} onChange={(e) => onChange({ ...noticia, fecha: e.target.value })} />
      </label>
      {conHora && (
        <label className="admin-field">
          <span>Hora</span>
          <input value={noticia.hora || ""} onChange={(e) => onChange({ ...noticia, hora: e.target.value })} />
        </label>
      )}
      <label className="admin-field admin-field-wide">
        <span>Título</span>
        <input value={noticia.titulo} onChange={(e) => onChange({ ...noticia, titulo: e.target.value })} />
      </label>
      {conBajada && (
        <label className="admin-field admin-field-wide">
          <span>Bajada</span>
          <textarea
            value={noticia.bajada || ""}
            onChange={(e) => onChange({ ...noticia, bajada: e.target.value })}
            rows={2}
          />
        </label>
      )}
      {!conBajada && (
        <label className="admin-field admin-field-wide">
          <span>Resumen</span>
          <textarea
            value={noticia.resumen || ""}
            onChange={(e) => onChange({ ...noticia, resumen: e.target.value })}
            rows={2}
          />
        </label>
      )}
    </div>
  );
}

// ---------------------------------------------------------------
// RADIO
// ---------------------------------------------------------------
function RadioTab({
  data,
  setData,
}: {
  data: SiteData;
  setData: React.Dispatch<React.SetStateAction<SiteData>>;
}) {
  const r = data.radio;
  function update(patch: Partial<SiteData["radio"]>) {
    setData({ ...data, radio: { ...r, ...patch } });
  }
  return (
    <div>
      <h2 className="admin-h2">Radio en vivo</h2>
      <div className="admin-grid">
        <label className="admin-field admin-toggle-field">
          <span>Estado</span>
          <label className="admin-toggle">
            <input type="checkbox" checked={r.enVivo} onChange={(e) => update({ enVivo: e.target.checked })} />
            {r.enVivo ? "En vivo" : "Fuera de aire"}
          </label>
        </label>
        <label className="admin-field">
          <span>Nombre del programa actual</span>
          <input value={r.nombrePrograma} onChange={(e) => update({ nombrePrograma: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>Locutor</span>
          <input value={r.locutor} onChange={(e) => update({ locutor: e.target.value })} />
        </label>
        <label className="admin-field admin-field-wide">
          <span>URL de streaming</span>
          <input value={r.urlStreaming} onChange={(e) => update({ urlStreaming: e.target.value })} />
        </label>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// CATEGORÍAS
// ---------------------------------------------------------------
function CategoriasTab({
  data,
  setData,
}: {
  data: SiteData;
  setData: React.Dispatch<React.SetStateAction<SiteData>>;
}) {
  const cats = data.categorias;
  function updateAt(i: number, c: Categoria) {
    const copy = [...cats];
    copy[i] = c;
    setData({ ...data, categorias: copy });
  }
  function removeAt(i: number) {
    setData({ ...data, categorias: cats.filter((_, idx) => idx !== i) });
  }
  function add() {
    setData({ ...data, categorias: [...cats, { nombre: "", color: "#2F4B3C" }] });
  }
  return (
    <div>
      <h2 className="admin-h2">Categorías</h2>
      <p className="admin-hint">
        El nombre debe escribirse igual en las noticias para que el color coincida (ej. &quot;Deportes&quot;).
      </p>
      {cats.map((c, i) => (
        <div className="admin-grid" key={i} style={{ marginBottom: 10, alignItems: "end" }}>
          <label className="admin-field">
            <span>Nombre</span>
            <input value={c.nombre} onChange={(e) => updateAt(i, { ...c, nombre: e.target.value })} />
          </label>
          <label className="admin-field">
            <span>Color</span>
            <input type="color" value={c.color} onChange={(e) => updateAt(i, { ...c, color: e.target.value })} />
          </label>
          <button className="btn-danger" onClick={() => removeAt(i)}>
            Eliminar
          </button>
        </div>
      ))}
      <button className="btn-secondary" onClick={add}>
        + Agregar categoría
      </button>
    </div>
  );
}

// ---------------------------------------------------------------
// MENÚ
// ---------------------------------------------------------------
function MenuTab({
  data,
  setData,
}: {
  data: SiteData;
  setData: React.Dispatch<React.SetStateAction<SiteData>>;
}) {
  const items = data.menu;
  function updateAt(i: number, m: MenuItem) {
    const copy = [...items];
    copy[i] = m;
    setData({ ...data, menu: copy });
  }
  function removeAt(i: number) {
    setData({ ...data, menu: items.filter((_, idx) => idx !== i) });
  }
  function add() {
    setData({ ...data, menu: [...items, { nombre: "", href: "#" }] });
  }
  return (
    <div>
      <h2 className="admin-h2">Menú principal</h2>
      <p className="admin-hint">El orden en que los agregues acá es el orden en que aparecen en el sitio.</p>
      {items.map((m, i) => (
        <div className="admin-grid" key={i} style={{ marginBottom: 10, alignItems: "end" }}>
          <label className="admin-field">
            <span>Texto</span>
            <input value={m.nombre} onChange={(e) => updateAt(i, { ...m, nombre: e.target.value })} />
          </label>
          <label className="admin-field">
            <span>Enlace</span>
            <input value={m.href} onChange={(e) => updateAt(i, { ...m, href: e.target.value })} />
          </label>
          <button className="btn-danger" onClick={() => removeAt(i)}>
            Eliminar
          </button>
        </div>
      ))}
      <button className="btn-secondary" onClick={add}>
        + Agregar ítem al menú
      </button>
    </div>
  );
}

// ---------------------------------------------------------------
// CONTACTO
// ---------------------------------------------------------------
function ContactoTab({
  data,
  setData,
}: {
  data: SiteData;
  setData: React.Dispatch<React.SetStateAction<SiteData>>;
}) {
  const c = data.contacto;
  function update(patch: Partial<SiteData["contacto"]>) {
    setData({ ...data, contacto: { ...c, ...patch } });
  }
  return (
    <div>
      <h2 className="admin-h2">Datos de contacto</h2>
      <div className="admin-grid">
        <label className="admin-field admin-field-wide">
          <span>Dirección</span>
          <input value={c.direccion} onChange={(e) => update({ direccion: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>Teléfono</span>
          <input value={c.telefono} onChange={(e) => update({ telefono: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>WhatsApp</span>
          <input value={c.whatsapp} onChange={(e) => update({ whatsapp: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>Email</span>
          <input value={c.email} onChange={(e) => update({ email: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>Facebook</span>
          <input value={c.facebook} onChange={(e) => update({ facebook: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>Instagram</span>
          <input value={c.instagram} onChange={(e) => update({ instagram: e.target.value })} />
        </label>
      </div>
    </div>
  );
}
