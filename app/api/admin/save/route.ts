import { NextResponse } from "next/server";
import { isAuthenticated } from "../../../../lib/auth";

const FILE_PATH = "content/site.json";

export async function POST(req: Request) {
  if (!isAuthenticated()) {
    return NextResponse.json({ ok: false, error: "No autorizado. Vuelve a iniciar sesión." }, { status: 401 });
  }

  const OWNER = process.env.GITHUB_OWNER;
  const REPO = process.env.GITHUB_REPO;
  const BRANCH = process.env.GITHUB_BRANCH || "main";
  const TOKEN = process.env.GITHUB_TOKEN;

  if (!OWNER || !REPO || !TOKEN) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Faltan variables de entorno GITHUB_OWNER, GITHUB_REPO o GITHUB_TOKEN en Vercel. Revisa el LEEME.md.",
      },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Datos inválidos." }, { status: 400 });
  }

  const apiUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`;

  try {
    // 1. Leer el archivo actual para obtener su "sha" (GitHub lo exige para poder sobreescribir)
    const getRes = await fetch(`${apiUrl}?ref=${BRANCH}`, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    });

    if (!getRes.ok) {
      const errText = await getRes.text();
      return NextResponse.json(
        { ok: false, error: `No se pudo leer el archivo en GitHub: ${errText}` },
        { status: 502 }
      );
    }
    const current = await getRes.json();

    // 2. Escribir el nuevo contenido
    const newContent = Buffer.from(JSON.stringify(body, null, 2), "utf-8").toString("base64");

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: "application/vnd.github+json",
      },
      body: JSON.stringify({
        message: "Actualización de contenido desde el panel admin",
        content: newContent,
        sha: current.sha,
        branch: BRANCH,
      }),
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      return NextResponse.json(
        { ok: false, error: `No se pudo guardar en GitHub: ${errText}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: `Error inesperado: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
