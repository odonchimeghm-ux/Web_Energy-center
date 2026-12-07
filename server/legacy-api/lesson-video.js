// GET /api/lesson-video?lesson=<uuid>
// Толгой: Authorization: Bearer <Supabase access token>
//
// Хичээл үзэх эрхтэй (сургалт худалдаж авсан, үнэгүй хичээл эсвэл админ) хэрэглэгчид
// богино хугацаанд хүчинтэй Bunny Stream-ийн видео холбоос өгнө.
// Видеоны ID хөтчид хэзээ ч хадгалагдахгүй; холбоос нь хугацаа дуусахад ажиллахаа больно.
//
// Vercel → Project → Settings → Environment Variables:
//   SUPABASE_SECRET_KEY   (_supabase.js-ийг үз)
//   BUNNY_LIBRARY_ID      Bunny → Stream → Library → API → Video Library ID (тоо)
//   BUNNY_TOKEN_KEY       Bunny → Stream → Library → Security → Token authentication key
'use strict';

var crypto = require('crypto');
var sb = require('./_supabase');

var TTL_SECONDS = 2 * 60 * 60; // холбоос 2 цаг хүчинтэй
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Хуулахад санамсаргүй орсон хоосон зайг арилгана
function env(name) { return String(process.env[name] || '').trim(); }

// Дутуу/буруу тохиргооны НЭРС (утгыг хэзээ ч буцаахгүй)
function configProblems() {
  var bad = [];
  if (!sb.hasSecret()) bad.push('SUPABASE_SECRET_KEY');
  if (!/^\d{1,12}$/.test(env('BUNNY_LIBRARY_ID'))) bad.push('BUNNY_LIBRARY_ID');
  if (!env('BUNNY_TOKEN_KEY')) bad.push('BUNNY_TOKEN_KEY');
  return bad;
}

// Bunny-ийн баримт бичиг: token = SHA256_HEX(token_security_key + video_id + expires)
function signedEmbedUrl(videoId, now) {
  var expires = Math.floor((now || Date.now()) / 1000) + TTL_SECONDS;
  var token = crypto.createHash('sha256')
    .update(env('BUNNY_TOKEN_KEY') + videoId + expires)
    .digest('hex');
  return 'https://player.mediadelivery.net/embed/' + env('BUNNY_LIBRARY_ID') + '/' +
    encodeURIComponent(videoId) + '?token=' + token + '&expires=' + expires +
    '&autoplay=false&preload=true&responsive=true';
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  var lessonId = String((req.query && req.query.lesson) || '');
  if (!UUID.test(lessonId)) return res.status(400).json({ error: 'invalid_lesson' });

  var token = sb.bearer(req);
  if (!token) return res.status(401).json({ error: 'login_required' });
  var problems = configProblems();
  if (problems.length) return res.status(503).json({ error: 'not_configured', check: problems });

  try {
    var user = await sb.getUser(token);
    if (!user) return res.status(401).json({ error: 'login_required' });

    // Эрхийн шалгалт мэдээллийн санд (RLS-тэй ижил функц): админ, эрхтэй эсвэл үнэгүй хичээл
    var allowed = await sb.rpcAsUser(token, 'can_view_lesson', { p_lesson: lessonId });
    if (allowed !== true) return res.status(403).json({ error: 'forbidden' });

    var rows = await sb.selectAsService(
      '/rest/v1/lesson_media?select=provider,video_id&lesson_id=eq.' + lessonId + '&limit=1'
    );
    var media = rows[0];
    if (!media || media.provider !== 'bunny' || !media.video_id) {
      return res.status(404).json({ error: 'no_video' });
    }
    return res.status(200).json({ url: signedEmbedUrl(media.video_id), expiresIn: TTL_SECONDS });
  } catch (err) {
    console.error('lesson-video', err && err.message);
    return res.status(502).json({ error: 'upstream_unavailable' });
  }
}

module.exports = handler;
module.exports.signedEmbedUrl = signedEmbedUrl; // тестэд
