// Project 90 Days аппын дэлгэцийн бүтэц (эх аппын HTML-ээс). Үйлдэл нь planner-engine.js-д.
export const plannerMarkup = "<main>\n" +
  "<header class=\"brand\"><img src=\"/project-90-days/logo.png\" width=\"64\" height=\"64\" alt=\"Энержи сэтгэл зүйн төв\"><div><b>Өөрчлөлт 2027</b><strong>Project 90 days</strong><small><em>Одоо</em><span>·</span><span>Өнгөрсөн</span><span>·</span><span>Ирээдүй</span></small></div></header>\n" +
  "<section id=\"today\">\n" +
  "  <div class=\"hero\"><span class=\"tile t1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2\"/></svg></span><div><h1>Өнөөдөр</h1><p>Нэг жижиг алхам хангалттай.</p></div></div>\n" +
  "  <div class=\"row\"><button data-shift=\"-1\" aria-label=\"Өмнөх өдөр\">‹</button><b id=\"dlabel\"></b><button data-shift=\"1\" id=\"next\" aria-label=\"Дараагийн өдөр\">›</button></div>\n" +
  "    <div class=\"c word\"><span aria-hidden=\"true\">💜</span><div><small>Өнөөдрийн дэмжих үг</small><p id=\"word\"></p></div></div>\n" +
  "  <div class=\"c\"><label id=\"moodq\">Өнөөдөр би ямар байна вэ?</label><div class=\"moods\" id=\"moods\" role=\"group\" aria-labelledby=\"moodq\"></div>\n" +
  "    <div id=\"care\" hidden><b id=\"caret\"></b><p id=\"carea\"></p><label for=\"mnote\">Надад юу нөлөөлж байна вэ? (хүсвэл)</label><input id=\"mnote\"></div></div>\n" +
  "  <div class=\"c g\"><label for=\"step\">Өдрийн зорилго (нэг жижиг алхам)</label><input id=\"step\" placeholder=\"Жишээ: 10 минут алхана\"><button class=\"big\" id=\"done\" aria-pressed=\"false\">Хийсэн</button></div>\n" +
  "  <div class=\"c p\" id=\"bktoday\" hidden></div>\n" +
  "  <div class=\"c\"><label for=\"tdtext\">Өнөөдрийн ажил</label><input id=\"tdtext\" maxlength=\"80\" placeholder=\"Жишээ: эмчид цаг авах\">\n" +
  "    <div class=\"tdflags\"><button id=\"tdimp\" aria-pressed=\"false\">Чухал</button><button id=\"tdurg\" aria-pressed=\"false\">Яаралтай</button></div>\n" +
  "    <button class=\"big\" id=\"tdadd\">Нэмэх</button><div id=\"tdlist\"></div><p class=\"note\" id=\"tdmsg\" role=\"status\">Чухал, яаралтай эсэхийг нь дарж тэмдэглэвэл жагсаалт өөрөө эрэмбэлнэ.</p></div>\n" +
  "  <div class=\"c\"><label id=\"thq\">Өнөөдрийн талархал</label><p class=\"note\">Юунд, хэнд талархаж байна вэ? Нэг мөр бичихэд ч хангалттай.</p>\n" +
  "    <input class=\"thx\" aria-label=\"Талархал 1\" maxlength=\"120\" placeholder=\"Жишээ: найзтайгаа инээлдсэндээ\"><input class=\"thx\" aria-label=\"Талархал 2\" maxlength=\"120\" placeholder=\"2 (хүсвэл)\"><input class=\"thx\" aria-label=\"Талархал 3\" maxlength=\"120\" placeholder=\"3 (хүсвэл)\"></div>\n" +
  "  <div class=\"c p\" id=\"ifcard\"></div>\n" +
  "  <details class=\"c fold\"><summary>Өдөр бүрийн сануулга</summary>\n" +
  "    <label for=\"rtime\" style=\"margin-top:8px\">Хэдэн цагт сануулах вэ?</label><input id=\"rtime\" type=\"time\" value=\"20:00\">\n" +
  "    <div class=\"row\" style=\"margin-top:8px\"><a class=\"btnlink\" id=\"gcal\" href=\"#\" target=\"_blank\" rel=\"noopener\">Google календарь</a><button id=\"ics\">Утасны календарь</button></div>\n" +
  "    <p class=\"note\" id=\"imsg\" role=\"status\">2027 оны эцэс хүртэл өдөр бүр сануулна. Календарь дээрээ «Хадгалах» дарна.</p></details>\n" +
  "</section>\n" +
  "\n" +
  "<section id=\"habit\" hidden>\n" +
  "  <div class=\"hero\"><span class=\"tile t2\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9z\"/></svg></span><div><h1>Дадал</h1><p>Хийсэн өдрөө дарж тэмдэглэ. Алгассан ч үргэлжлүүл.</p></div></div>\n" +
  "    <div class=\"c g\"><label for=\"habitName\">Миний дадал (3 хүртэл)</label><input id=\"habitName\" placeholder=\"Жишээ: өглөө нэг аяга ус уух\"><input id=\"habit2\" aria-label=\"Хоёр дахь дадал\" placeholder=\"2 дахь дадал (хүсвэл)\"><input id=\"habit3\" aria-label=\"Гурав дахь дадал\" placeholder=\"3 дахь дадал (хүсвэл)\"></div>\n" +
  "  <div class=\"c\"><div class=\"hpick\" id=\"hpick\"></div><div class=\"row\"><button data-month=\"-1\" aria-label=\"Өмнөх сар\">‹</button><b id=\"mlabel\"></b><button data-month=\"1\" aria-label=\"Дараагийн сар\">›</button></div>\n" +
  "    <div class=\"days note\" style=\"text-align:center;margin:8px 0 4px\"><span>Да</span><span>Мя</span><span>Лх</span><span>Пү</span><span>Ба</span><span>Бя</span><span>Ня</span></div>\n" +
  "    <div class=\"days\" id=\"cal\"></div><p class=\"note\">🔥 бол тухайн өдрийн зорилго биелсэн. Доор нь хийсэн бүх дадлын icon гарна. Ногоон хүрээ бол бүгдийг хийсэн өдөр. Өдөр дарахад дээр сонгосон дадал тэмдэглэгдэнэ.</p></div>\n" +
  "  <div class=\"c\"><div class=\"row\"><label style=\"margin:0\">2027 он дүүрч байна</label><span class=\"note\" id=\"count\"></span></div><div class=\"year\" id=\"year\" style=\"margin-top:10px\"></div><div class=\"leg\"><span><i></i>Тэмдэглээгүй</span><span><i class=\"a\"></i>Дадал эсвэл алхам</span><span><i class=\"b\"></i>Хоёулаа</span></div><p class=\"note\">Нэг дөрвөлжин бол 2027 оны нэг өдөр. 1 сарын 1 нээс эхлэн будагдана.</p></div>\n" +
  "</section>\n" +
  "\n" +
  "<section id=\"goal\" hidden>\n" +
  "  <div class=\"hero\"><span class=\"tile t3\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 21V4M5 4h12l-2.5 4L17 12H5\"/></svg></span><div><h1>Миний нэг зорилго</h1><p>Нэгийг сонгоход хангалттай.</p></div></div>\n" +
  "    <div class=\"c g\"><label for=\"want\">Би юу хүсэж байна вэ?</label><textarea id=\"want\" data-g=\"want\"></textarea></div>\n" +
  "  <div class=\"c\"><label for=\"why\">Энэ надад яагаад чухал вэ?</label><textarea id=\"why\" data-g=\"why\"></textarea></div>\n" +
  "  <div class=\"c p\"><label for=\"if\">Хэрэв ... болвол (хэзээ, хаана)</label><input id=\"if\" data-g=\"if\" placeholder=\"өглөөний цайгаа уусны дараа\"><label for=\"then\" style=\"margin-top:12px\">Тэгвэл би ... хийнэ</label><input id=\"then\" data-g=\"then\" placeholder=\"10 хуудас ном уншина\"></div>\n" +
  "  <div class=\"c g\"><label id=\"bkq\">Зорилгодоо цаг блоклох</label><p class=\"note\">Долоо хоногийн аль өдөр, хэдэн цагт энэ зорилгод зориулах вэ?</p>\n" +
  "    <div class=\"bkd\" id=\"bkdays\" role=\"group\" aria-labelledby=\"bkq\"></div>\n" +
  "    <label for=\"bktime\" style=\"margin-top:10px\">Эхлэх цаг</label><input id=\"bktime\" type=\"time\" value=\"07:00\">\n" +
  "    <label for=\"bkmin\" style=\"margin-top:10px\">Үргэлжлэх хугацаа</label><select id=\"bkmin\"><option value=\"15\">15 минут</option><option value=\"30\">30 минут</option><option value=\"45\">45 минут</option><option value=\"60\">1 цаг</option><option value=\"90\">1 цаг 30 минут</option></select>\n" +
  "    <p id=\"bksum\" class=\"bksum\" role=\"status\"></p>\n" +
  "    <div class=\"row\"><a class=\"btnlink\" id=\"bkg\" href=\"#\" target=\"_blank\" rel=\"noopener\">Google календарь</a><button id=\"bkics\">Утасны календарь</button></div>\n" +
  "    <p class=\"note\" id=\"bkmsg\" role=\"status\">Календарь дээрээ «Хадгалах» дарна. Цагаа өөрчилбөл хуучин үйлдлээ календараас устгана уу.</p></div>\n" +
  "  <div class=\"c\"><label for=\"small\">Саад гарвал хийх хамгийн жижиг хувилбар</label><input id=\"small\" data-g=\"small\" placeholder=\"1 хуудас уншина\"></div>\n" +
  "</section>\n" +
  "\n" +
  "<section id=\"week\" hidden>\n" +
  "  <div class=\"hero\"><span class=\"tile t4\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M3 10h18M8 3v4M16 3v4M8 15l3 3 5-5\"/></svg></span><div><h1>Тайлан</h1><p>Юуг үргэлжлүүлэхээ эргэн харъя.</p></div></div>\n" +
  "  <div class=\"seg\" id=\"seg\" role=\"group\" aria-label=\"Тайлангийн хугацаа\"><button data-per=\"w\" aria-pressed=\"true\">7 хоног</button><button data-per=\"m\" aria-pressed=\"false\">Сар</button><button data-per=\"q\" aria-pressed=\"false\">Улирал</button><button data-per=\"y\" aria-pressed=\"false\">Жил</button></div>\n" +
  "  <div id=\"wkview\">\n" +
  "  <div class=\"row\"><button data-week=\"-1\" aria-label=\"Өмнөх долоо хоног\">‹</button><b id=\"wlabel\"></b><button data-week=\"1\" aria-label=\"Дараагийн долоо хоног\">›</button></div>\n" +
  "  <p class=\"sub\" id=\"wsum\"></p>\n" +
  "  <div class=\"c\"><label>7 хоногийн зорилго</label><p class=\"note\">Өдөр бүрд нэг богино зорилго бичээд, хийсэн бол ✓ дар.</p><div id=\"plan\"></div></div>\n" +
  "  <div class=\"c\"><label>Долоо хоногийн тайлан</label><div id=\"wpic\"></div></div>\n" +
  "  <div class=\"c g\"><label for=\"win\">Юу болж байна вэ?</label><textarea id=\"win\" data-w=\"win\"></textarea></div>\n" +
  "  <div class=\"c p\"><label for=\"block\">Юу саад болсон бэ?</label><textarea id=\"block\" data-w=\"block\"></textarea></div>\n" +
  "  <div class=\"c\"><label for=\"nx\">Дараагийн нэг алхам юу вэ?</label><textarea id=\"nx\" data-w=\"next\"></textarea></div>\n" +
  "  <div class=\"c\"><label for=\"remail\">Долоо хоногийн тайлангаа өөртөө илгээх</label>\n" +
  "    <input id=\"remail\" type=\"email\" autocomplete=\"email\" placeholder=\"Таны имэйл хаяг\">\n" +
  "    <label class=\"chk\"><input type=\"checkbox\" id=\"rmood\"> Сэтгэл хөдлөл, тэмдэглэлээ оруулах</label>\n" +
  "    <div class=\"row\" style=\"margin-top:8px\"><a id=\"rsend\" href=\"mailto:\">Имэйл бэлтгэх</a><button id=\"rcopy\">Тайлан хуулах</button></div>\n" +
  "    <p class=\"note\" id=\"rmsg\" role=\"status\">Имэйл нээгдмэгц өөрөө «Илгээх» дарна.</p></div>\n" +
  "  </div>\n" +
  "  <div id=\"pview\" hidden>\n" +
  "    <div class=\"row\"><button id=\"pprev\" aria-label=\"Өмнөх үе\">‹</button><b id=\"plabel\"></b><button id=\"pnext\" aria-label=\"Дараагийн үе\">›</button></div>\n" +
  "    <p class=\"sub\" id=\"pnote\"></p>\n" +
  "    <div class=\"c\" id=\"pbody\"></div>\n" +
  "    <div class=\"c g\"><label for=\"pkeep\">Юуг үргэлжлүүлэх вэ?</label><textarea id=\"pkeep\"></textarea></div>\n" +
  "    <div class=\"c p\"><label for=\"pchange\">Юуг өөрчлөх вэ?</label><textarea id=\"pchange\"></textarea></div>\n" +
  "    <div class=\"c\"><label class=\"chk\"><input type=\"checkbox\" id=\"pmood\"> Илгээхдээ сэтгэл хөдлөлийг оруулах</label>\n" +
  "      <div class=\"row\" style=\"margin-top:8px\"><a class=\"btnlink\" id=\"psend\" href=\"mailto:\">Имэйл бэлтгэх</a><button id=\"pcopy\">Тайлан хуулах</button></div><p class=\"note\" id=\"pmsg\" role=\"status\">Имэйл нь «Долоо хоног» хэсэгт бичсэн хаяг руу бэлтгэгдэнэ.</p></div>\n" +
  "  </div>\n" +
  "  <details class=\"c fold\"><summary>Нөөц хуулбар</summary><p class=\"note\">Тэмдэглэл таны бүртгэлд хадгалагдана. Хуулбар хэрэгтэй бол эндээс хуулж аваарай.</p>\n" +
  "    <textarea id=\"backup\" aria-label=\"Нөөц хуулбар\" placeholder=\"Сэргээх бол хуулбараа энд буулгана\"></textarea>\n" +
  "    <div class=\"row\" style=\"margin-top:8px\"><button id=\"copy\">Хуулбар авах</button><button id=\"restore\">Сэргээх</button></div><p class=\"note\" id=\"msg\" role=\"status\"></p></details>\n" +
  "</section>\n" +
  "<section id=\"money\" hidden>\n" +
  "  <div class=\"hero\"><span class=\"tile t5\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11\"/><circle cx=\"16\" cy=\"13.5\" r=\"1.3\"/></svg></span><div><h1>Санхүү</h1><p>Мөнгө хаашаа явж байгааг хар.</p></div></div>\n" +
  "  <div class=\"row\"><button data-fin=\"-1\" aria-label=\"Өмнөх сар\">‹</button><b id=\"flabel\"></b><button data-fin=\"1\" aria-label=\"Дараагийн сар\">›</button></div>\n" +
  "  <div class=\"c g\" style=\"margin-top:12px\"><div class=\"note\">Энэ сард үлдсэн</div><div class=\"hbig\" id=\"left\"></div><div class=\"note\" id=\"flow\"></div></div>\n" +
  "  <div class=\"c\"><label for=\"amt\">Дүн (₮)</label><input id=\"amt\" inputmode=\"numeric\" placeholder=\"Жишээ: 15000\">\n" +
  "    <div class=\"note\" style=\"margin-top:8px\">Дүнгээ бичээд төрлийг нь дар.</div><div class=\"chips\" id=\"chips\"></div>\n" +
  "    <div class=\"row\"><span class=\"note\" id=\"last\" role=\"status\"></span><button id=\"undo\">Сүүлийнхийг устгах</button></div></div>\n" +
  "  <div class=\"c\"><label style=\"margin:0\">Зардлын төсөв</label><div id=\"cats\"></div></div>\n" +
  "  <div class=\"c p\"><label for=\"sgoal\">Хуримтлалын зорилго (₮)</label><input id=\"sgoal\" inputmode=\"numeric\" placeholder=\"Жишээ: 1000000\">\n" +
  "    <div class=\"jars\">\n" +
  "      <div><b>Орлого</b><svg class=\"jar\" id=\"ijar\" viewBox=\"0 0 160 190\" role=\"img\" aria-label=\"Орлогын сав\"></svg><div class=\"jt\" id=\"itext\"></div>\n" +
  "        <input id=\"iamt\" inputmode=\"numeric\" placeholder=\"Дүн ₮\" aria-label=\"Орлогын дүн\"><button class=\"big\" id=\"iadd\">Орлого хийх</button></div>\n" +
  "      <div><b>Хуримтлал</b><svg class=\"jar\" id=\"jar\" viewBox=\"0 0 160 190\" role=\"img\" aria-label=\"Хуримтлалын сав\"></svg><div class=\"jt\" id=\"saved\"></div>\n" +
  "        <input id=\"samt\" inputmode=\"numeric\" placeholder=\"Дүн ₮\" aria-label=\"Хуримтлах дүн\"><button class=\"big\" id=\"sadd\">Хуримтлах</button></div>\n" +
  "    </div>\n" +
  "    <p class=\"note\" id=\"smsg\" role=\"status\">Орлогын савны зоос зарцуулах тусам цөөрнө.</p></div>\n" +
  "</section>\n" +
  "<p class=\"note\" id=\"warn\" hidden>Энэ хөтөч тэмдэглэлийг хадгалж чадахгүй байна. Хуудсыг хаавал бичсэн зүйл устана.</p>\n" +
  "<p class=\"note\">© 2027 Энержи сэтгэл зүйн төв<br><a href=\"https://www.energyacademy.mn\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--on);font-weight:800\">www.energyacademy.mn</a> · <button id=\"again\">Зааврыг дахин харах</button></p>\n" +
  "</main>\n" +
  "<div id=\"tour\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"ttitle\" hidden><div class=\"c tbox\">\n" +
  "  <small id=\"tstep\"></small><h2 id=\"ttitle\"></h2><p id=\"ttext\"></p><input id=\"tinput\" aria-labelledby=\"ttitle\">\n" +
  "  <button class=\"big\" id=\"tnext\"></button><button id=\"tskip\">Алгасах</button></div></div>\n" +
  "<nav>\n" +
  "  <button data-tab=\"today\" aria-pressed=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2\"/></svg>Өнөөдөр</button><button data-tab=\"habit\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9z\"/></svg>Дадал</button><button data-tab=\"goal\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 21V4M5 4h12l-2.5 4L17 12H5\"/></svg>Зорилго</button><button data-tab=\"week\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M3 10h18M8 3v4M16 3v4M8 15l3 3 5-5\"/></svg>Тайлан</button>\n" +
  "<button data-tab=\"money\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11\"/><circle cx=\"16\" cy=\"13.5\" r=\"1.3\"/></svg>Санхүү</button></nav>";
