export interface Noticia {
  categoria: string;
  titulo: string;
  fecha: string;
  resumen?: string;
  bajada?: string;
  hora?: string;
  imagenAlt?: string;
}

export interface Categoria {
  nombre: string;
  color: string;
}

export interface MenuItem {
  nombre: string;
  href: string;
}

export interface SiteData {
  site: {
    nombre: string;
    eslogan: string;
    region: string;
    ciudad: string;
    coordenadas: string;
  };
  radio: {
    enVivo: boolean;
    nombrePrograma: string;
    locutor: string;
    urlStreaming: string;
  };
  noticiaPrincipal: Noticia;
  destacadas: Noticia[];
  ultimasNoticias: Noticia[];
  categorias: Categoria[];
  menu: MenuItem[];
  contacto: {
    direccion: string;
    telefono: string;
    whatsapp: string;
    email: string;
    facebook: string;
    instagram: string;
  };
}
