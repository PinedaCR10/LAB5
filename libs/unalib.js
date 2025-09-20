// libs/unalib.js

// Regex sólidas
const YT_REGEX =
  /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[^\s]*)$/i;

const IMG_REGEX =
  /^(https?:\/\/[^\s]+?\.(?:png|jpg|jpeg|gif|bmp|webp|avif|svg))(?:\?[^\s]*)?$/i;

const VIDEO_FILE_REGEX =
  /^(https?:\/\/[^\s]+?\.(?:mp4|webm|ogg))(?:\?[^\s]*)?$/i;

// Escapar HTML (anti-XSS)
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Teléfono CR tipo dddd-dddd
function is_valid_phone(phone) {
  try {
    return /^\d{4}-\d{4}$/.test(String(phone));
  } catch {
    return false;
  }
}

function is_valid_url_image(url) {
  try {
    return IMG_REGEX.test(String(url));
  } catch {
    return false;
  }
}

function is_valid_yt_video(url) {
  try {
    return YT_REGEX.test(String(url));
  } catch {
    return false;
  }
}

function is_valid_url_video_file(url) {
  try {
    return VIDEO_FILE_REGEX.test(String(url));
  } catch {
    return false;
  }
}

function getYTVideoId(url) {
  const m = String(url).match(YT_REGEX);
  return m ? m[1] : null;
}

function getEmbeddedCode(url) {
  const id = getYTVideoId(url);
  if (!id) return null;
  const embed = `https://www.youtube.com/embed/${id}`;
  return `<iframe src="${embed}" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:8px"></iframe>`;
}

function getImageTag(url) {
  return `<img src="${url}" alt="image" style="max-height:400px;max-width:400px;border-radius:8px">`;
}

function getVideoFileTag(url) {
  return `<video src="${url}" controls style="width:100%;max-width:560px;border-radius:8px"></video>`;
}

// <-- FUNCIÓN CLAVE DEL LAB -->
function validateMessage(msg) {
  // siempre devolveremos JSON stringificado
  if (!msg || typeof msg !== 'string') {
    return JSON.stringify({ nombre: 'Anónimo', mensaje: '' });
  }

  try {
    const obj = JSON.parse(msg); // { nombre, mensaje, color }
    const raw = String(obj.mensaje || '').trim();

    // Imagen
    if (is_valid_url_image(raw)) {
      obj.mensaje = getImageTag(raw);
    }
    // Video YouTube
    else if (is_valid_yt_video(raw)) {
      const code = getEmbeddedCode(raw);
      obj.mensaje = code || `<span>${escapeHtml(raw)}</span>`;
    }
    // Video archivo
    else if (is_valid_url_video_file(raw)) {
      obj.mensaje = getVideoFileTag(raw);
    }
    // Texto (sanitizado)
    else {
      obj.mensaje = `<span>${escapeHtml(raw)}</span>`;
    }

    // también sanearemos el nombre por si acaso
    obj.nombre = escapeHtml(String(obj.nombre || 'Anónimo'));

    return JSON.stringify(obj);
  } catch (e) {
    // si vino texto plano/no JSON, lo devolvemos escapado
    return JSON.stringify({ nombre: 'Anónimo', mensaje: `<span>${escapeHtml(msg)}</span>` });
  }
}

module.exports = {
  // validadores
  is_valid_phone,
  is_valid_url_image,
  is_valid_yt_video,
  is_valid_url_video_file,
  // helpers
  getYTVideoId,
  getEmbeddedCode,
  getImageTag,
  // anti-XSS
  escapeHtml,
  // principal
  validateMessage,
};
