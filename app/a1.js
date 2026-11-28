// Nội dung A1. Mỗi bài (unit) gồm: từ vựng, ngữ pháp (HTML), bài tập ngữ pháp.
// Danh từ: { de, art, pl, vi, ex, exVi }. Từ/cụm khác: { de, vi, ex, exVi, pos }.
// Bài tập: fill (chọn đáp án điền chỗ trống), order (xếp câu), mc (trắc nghiệm).
window.COURSE = {
  levels: [
    { id: "A1", name: "Khởi đầu", ready: true },
    { id: "A2", name: "Sơ cấp", ready: false },
    { id: "B1", name: "Trung cấp", ready: false },
    { id: "B2", name: "Trung cao cấp", ready: false },
  ],
  units: [
    // ───────────────────────── 0. PHÁT ÂM ─────────────────────────
    {
      id: "a1-0",
      level: "A1",
      icon: "🔤",
      title: "Chữ cái & phát âm",
      goal: "Đọc đúng các âm đặc biệt: ä, ö, ü, ß, ei, ie, ch, sch…",
      vocab: [
        { de: "mein", vi: "của tôi", pos: "đại từ sở hữu", ex: "Das ist mein Buch.", exVi: "Đây là sách của tôi.", note: "ei đọc là “ai”" },
        { de: "Liebe", art: "die", pl: "", vi: "tình yêu", ex: "Liebe ist schön.", exVi: "Tình yêu thật đẹp.", note: "ie đọc là “i” kéo dài" },
        { de: "heute", vi: "hôm nay", pos: "trạng từ", ex: "Heute ist Montag.", exVi: "Hôm nay là thứ Hai.", note: "eu đọc là “oi”" },
        { de: "ich", vi: "tôi", pos: "đại từ", ex: "Ich lerne Deutsch.", exVi: "Tôi học tiếng Đức.", note: "ch sau i, e là âm gió nhẹ: “ich” đọc gần như “ix”, không phải “ích”" },
        { de: "Buch", art: "das", pl: "die Bücher", vi: "quyển sách", ex: "Das Buch ist neu.", exVi: "Quyển sách còn mới.", note: "ch sau a, o, u đọc như “kh”" },
        { de: "Schule", art: "die", pl: "die Schulen", vi: "trường học", ex: "Die Schule ist groß.", exVi: "Trường học thì lớn.", note: "sch đọc như “s” uốn lưỡi (sh)" },
        { de: "spielen", vi: "chơi", pos: "động từ", ex: "Wir spielen Fußball.", exVi: "Chúng tôi chơi bóng đá.", note: "sp ở đầu từ đọc là “shp”" },
        { de: "Straße", art: "die", pl: "die Straßen", vi: "con đường", ex: "Die Straße ist lang.", exVi: "Con đường thì dài.", note: "st đầu từ đọc “sht”, ß = “ss”" },
        { de: "Wasser", art: "das", pl: "", vi: "nước", ex: "Das Wasser ist kalt.", exVi: "Nước thì lạnh.", note: "w đọc như “v” tiếng Việt" },
        { de: "Vater", art: "der", pl: "die Väter", vi: "bố", ex: "Mein Vater ist Lehrer.", exVi: "Bố tôi là giáo viên.", note: "v thường đọc như “ph”" },
        { de: "zehn", vi: "mười", pos: "số", ex: "Ich habe zehn Bücher.", exVi: "Tôi có mười quyển sách.", note: "z đọc là “ts”, h sau nguyên âm thì câm" },
        { de: "ja", vi: "vâng, có", pos: "từ", ex: "Ja, gern!", exVi: "Vâng, sẵn lòng!", note: "j đọc như “d” nhẹ (giống y)" },
        { de: "schön", vi: "đẹp", pos: "tính từ", ex: "Das ist schön!", exVi: "Cái này đẹp quá!", note: "ö: miệng tròn như “ô”, lưỡi nói “ê”" },
        { de: "müde", vi: "mệt", pos: "tính từ", ex: "Ich bin müde.", exVi: "Tôi mệt.", note: "ü: miệng tròn như “u”, lưỡi nói “i”" },
        { de: "Käse", art: "der", pl: "", vi: "phô mai", ex: "Der Käse ist gut.", exVi: "Phô mai ngon.", note: "ä đọc gần như “e”" },
      ],
      grammar: `
        <p>Tiếng Đức <b>viết sao đọc gần như vậy</b>. Chỉ cần nhớ vài quy tắc dưới đây là bạn đọc được hầu hết các từ, kể cả từ chưa gặp bao giờ.</p>
        <h4>Nguyên âm đặc biệt (Umlaut)</h4>
        <table class="gtable">
          <tr><th>Chữ</th><th>Cách đọc</th><th>Ví dụ</th></tr>
          <tr><td><b>ä</b></td><td>gần như “e”</td><td data-say="Käse">Käse</td></tr>
          <tr><td><b>ö</b></td><td>tròn môi như “ô”, lưỡi đặt như “ê”</td><td data-say="schön">schön</td></tr>
          <tr><td><b>ü</b></td><td>tròn môi như “u”, lưỡi đặt như “i”</td><td data-say="müde">müde</td></tr>
          <tr><td><b>ß</b></td><td>“ss” (gọi là Eszett)</td><td data-say="Straße">Straße</td></tr>
        </table>
        <h4>Cặp nguyên âm</h4>
        <table class="gtable">
          <tr><th>Chữ</th><th>Cách đọc</th><th>Ví dụ</th></tr>
          <tr><td><b>ei</b></td><td>“ai”</td><td data-say="mein">mein</td></tr>
          <tr><td><b>ie</b></td><td>“i” kéo dài</td><td data-say="Liebe">Liebe</td></tr>
          <tr><td><b>eu, äu</b></td><td>“oi”</td><td data-say="heute">heute</td></tr>
        </table>
        <p class="tip">💡 Mẹo nhớ <b>ei</b> và <b>ie</b>: đọc theo <b>chữ thứ hai</b>. <i>ei</i> → “ai” (giống tên chữ i trong tiếng Anh), <i>ie</i> → “i”.</p>
        <h4>Phụ âm khác tiếng Việt</h4>
        <table class="gtable">
          <tr><th>Chữ</th><th>Cách đọc</th><th>Ví dụ</th></tr>
          <tr><td><b>w</b></td><td>“v”</td><td data-say="Wasser">Wasser</td></tr>
          <tr><td><b>v</b></td><td>thường là “ph”</td><td data-say="Vater">Vater</td></tr>
          <tr><td><b>z</b></td><td>“ts”</td><td data-say="zehn">zehn</td></tr>
          <tr><td><b>j</b></td><td>như “y” (“d” nhẹ)</td><td data-say="ja">ja</td></tr>
          <tr><td><b>sch</b></td><td>“sh” (s uốn lưỡi)</td><td data-say="Schule">Schule</td></tr>
          <tr><td><b>sp, st</b> (đầu từ)</td><td>“shp”, “sht”</td><td data-say="spielen">spielen</td></tr>
          <tr><td><b>ch</b> sau a, o, u</td><td>“kh”</td><td data-say="Buch">Buch</td></tr>
          <tr><td><b>ch</b> sau i, e, ä, ö, ü</td><td>âm gió nhẹ: để miệng như nói “i” rồi thổi hơi qua lưỡi, gần như “x” nhẹ. “ich” ≈ “ix”, không đọc “ích”</td><td data-say="ich">ich</td></tr>
          <tr><td><b>h</b> sau nguyên âm</td><td>câm, kéo dài nguyên âm</td><td data-say="zehn">zehn</td></tr>
        </table>
        <p class="tip">🔊 Bấm vào ví dụ trong bảng để nghe. Hãy đọc to theo, phát âm cần luyện bằng miệng chứ không chỉ bằng mắt.</p>
      `,
      exercises: [
        { t: "mc", q: "Cặp chữ “ei” trong <b>mein</b> đọc là gì?", opts: ["ai", "i", "ê-i"], a: 0, ex: "ei luôn đọc là “ai”: mein, nein, Wein." },
        { t: "mc", q: "Cặp chữ “ie” trong <b>Liebe</b> đọc là gì?", opts: ["i kéo dài", "ai", "i-ê"], a: 0, ex: "ie đọc là “i” dài. Mẹo: đọc theo chữ thứ hai." },
        { t: "mc", q: "Chữ “w” trong <b>Wasser</b> đọc giống âm nào?", opts: ["v", "u", "qu"], a: 0, ex: "w tiếng Đức đọc như “v” tiếng Việt." },
        { t: "mc", q: "Chữ “z” trong <b>zehn</b> đọc là gì?", opts: ["ts", "d", "s"], a: 0, ex: "z luôn đọc là “ts”." },
        { t: "mc", q: "“eu” trong <b>heute</b> đọc là gì?", opts: ["oi", "ê-u", "iu"], a: 0, ex: "eu và äu đều đọc là “oi”." },
        { t: "mc", q: "“ß” tương đương với…", opts: ["ss", "b", "sz đọc tách"], a: 0, ex: "ß (Eszett) đọc là “ss”: Straße." },
        { t: "mc", q: "“sp” ở đầu <b>spielen</b> đọc là gì?", opts: ["shp", "sp", "xp"], a: 0, ex: "sp và st ở đầu từ đọc là “shp”, “sht”." },
        { t: "mc", q: "Từ nào có “ch” đọc như “kh”?", opts: ["Buch", "ich", "nicht"], a: 0, ex: "ch sau a, o, u đọc mạnh như “kh”. Sau i, e đọc nhẹ." },
        { t: "mc", q: "Chữ “v” trong <b>Vater</b> thường đọc là gì?", opts: ["ph", "v", "b"], a: 0, ex: "Trong từ gốc Đức, v đọc như “ph”: Vater, viel, vier." },
        { t: "mc", q: "Chữ “h” trong <b>zehn</b> đọc thế nào?", opts: ["Câm, làm nguyên âm dài ra", "Như “h” tiếng Việt", "Như “kh”"], a: 0, ex: "h đứng sau nguyên âm thì không đọc, chỉ làm nguyên âm dài hơn." },
      ],
    },

    // ───────────────────────── 1. CHÀO HỎI ─────────────────────────
    {
      id: "a1-1",
      level: "A1",
      icon: "👋",
      title: "Chào hỏi & giới thiệu",
      goal: "Chào, tạm biệt, nói tên và quê quán của mình.",
      vocab: [
        { de: "Hallo!", vi: "Xin chào! (thân mật)", pos: "câu", ex: "Hallo, Anna!", exVi: "Chào Anna!" },
        { de: "Guten Morgen!", vi: "Chào buổi sáng!", pos: "câu", ex: "Guten Morgen, Herr Müller!", exVi: "Chào buổi sáng, ông Müller!" },
        { de: "Guten Tag!", vi: "Xin chào! (ban ngày, lịch sự)", pos: "câu", ex: "Guten Tag, Frau Schmidt!", exVi: "Xin chào bà Schmidt!" },
        { de: "Guten Abend!", vi: "Chào buổi tối!", pos: "câu", ex: "Guten Abend! Wie geht es Ihnen?", exVi: "Chào buổi tối! Ông/bà khỏe không?" },
        { de: "Tschüss!", vi: "Tạm biệt! (thân mật)", pos: "câu", ex: "Tschüss, bis morgen!", exVi: "Tạm biệt, mai gặp nhé!" },
        { de: "Auf Wiedersehen!", vi: "Tạm biệt! (lịch sự)", pos: "câu", ex: "Auf Wiedersehen, Frau Weber!", exVi: "Tạm biệt bà Weber!" },
        { de: "Wie geht's?", vi: "Bạn khỏe không?", pos: "câu", ex: "Hallo Tom, wie geht's?", exVi: "Chào Tom, khỏe không?" },
        { de: "Gut, danke.", vi: "Khỏe, cảm ơn.", pos: "câu", ex: "Gut, danke. Und dir?", exVi: "Khỏe, cảm ơn. Còn bạn?" },
        { de: "danke", vi: "cảm ơn", pos: "từ", ex: "Danke schön!", exVi: "Cảm ơn nhiều!" },
        { de: "bitte", vi: "làm ơn / không có gì", pos: "từ", ex: "Ein Wasser, bitte.", exVi: "Cho một nước, làm ơn." },
        { de: "Entschuldigung!", vi: "Xin lỗi! / Làm phiền!", pos: "câu", ex: "Entschuldigung, wie heißen Sie?", exVi: "Xin lỗi, ông/bà tên gì?" },
        { de: "heißen", vi: "tên là", pos: "động từ", ex: "Ich heiße Linh.", exVi: "Tôi tên là Linh." },
        { de: "kommen", vi: "đến", pos: "động từ", ex: "Ich komme aus Vietnam.", exVi: "Tôi đến từ Việt Nam." },
        { de: "wohnen", vi: "sống, ở", pos: "động từ", ex: "Ich wohne in Berlin.", exVi: "Tôi sống ở Berlin." },
        { de: "Name", art: "der", pl: "die Namen", vi: "tên", ex: "Mein Name ist Minh.", exVi: "Tên tôi là Minh." },
        { de: "Land", art: "das", pl: "die Länder", vi: "đất nước", ex: "Vietnam ist ein schönes Land.", exVi: "Việt Nam là một đất nước đẹp." },
        { de: "Freut mich!", vi: "Rất vui được gặp!", pos: "câu", ex: "Ich bin Tom. – Freut mich!", exVi: "Tôi là Tom. – Rất vui được gặp!" },
      ],
      grammar: `
        <h4>1. Đại từ nhân xưng</h4>
        <table class="gtable">
          <tr><th>Tiếng Đức</th><th>Nghĩa</th></tr>
          <tr><td><b>ich</b></td><td>tôi</td></tr>
          <tr><td><b>du</b></td><td>bạn (thân mật)</td></tr>
          <tr><td><b>er / sie / es</b></td><td>anh ấy / cô ấy / nó</td></tr>
          <tr><td><b>wir</b></td><td>chúng tôi, chúng ta</td></tr>
          <tr><td><b>ihr</b></td><td>các bạn (thân mật)</td></tr>
          <tr><td><b>sie / Sie</b></td><td>họ / ông, bà, anh, chị (lịch sự)</td></tr>
        </table>
        <p class="tip">💡 <b>du</b> dùng với bạn bè, gia đình, trẻ em. <b>Sie</b> (viết hoa) dùng với người lạ, người lớn tuổi, trong công việc. Khi thi nói (Sprechen) với giám khảo, hãy dùng <b>Sie</b>.</p>
        <h4>2. Chia động từ có quy tắc</h4>
        <p>Bỏ đuôi <b>-en</b> của động từ nguyên mẫu (komm<s>en</s>), rồi thêm đuôi theo chủ ngữ:</p>
        <table class="gtable">
          <tr><th></th><th>Đuôi</th><th>kommen</th><th>wohnen</th><th>heißen</th></tr>
          <tr><td>ich</td><td><b>-e</b></td><td>komme</td><td>wohne</td><td>heiße</td></tr>
          <tr><td>du</td><td><b>-st</b></td><td>kommst</td><td>wohnst</td><td>heißt*</td></tr>
          <tr><td>er/sie/es</td><td><b>-t</b></td><td>kommt</td><td>wohnt</td><td>heißt</td></tr>
          <tr><td>wir</td><td><b>-en</b></td><td>kommen</td><td>wohnen</td><td>heißen</td></tr>
          <tr><td>ihr</td><td><b>-t</b></td><td>kommt</td><td>wohnt</td><td>heißt</td></tr>
          <tr><td>sie/Sie</td><td><b>-en</b></td><td>kommen</td><td>wohnen</td><td>heißen</td></tr>
        </table>
        <p class="small">* Gốc kết thúc bằng -ß, -s, -z thì với <b>du</b> chỉ thêm <b>-t</b>: du hei<b>ßt</b>.</p>
        <h4>3. Câu hỏi với W-</h4>
        <p>Từ để hỏi đứng đầu, <b>động từ luôn đứng vị trí thứ 2</b>:</p>
        <table class="gtable">
          <tr><td data-say="Wie heißt du?"><b>Wie</b> heißt du?</td><td>Bạn tên gì?</td></tr>
          <tr><td data-say="Woher kommen Sie?"><b>Woher</b> kommen Sie?</td><td>Ông/bà đến từ đâu?</td></tr>
          <tr><td data-say="Wo wohnst du?"><b>Wo</b> wohnst du?</td><td>Bạn sống ở đâu?</td></tr>
        </table>
        <p>Trả lời: Ich heiße Linh. · Ich komme <b>aus</b> Vietnam. · Ich wohne <b>in</b> Hanoi.</p>
      `,
      exercises: [
        { t: "fill", q: "Ich ___ aus Vietnam.", opts: ["komme", "kommst", "kommt"], a: 0, ex: "ich → đuôi -e: ich komme." },
        { t: "fill", q: "Woher ___ du?", opts: ["kommst", "komme", "kommen"], a: 0, ex: "du → đuôi -st: du kommst." },
        { t: "fill", q: "Er ___ in Berlin.", opts: ["wohnt", "wohnst", "wohne"], a: 0, ex: "er/sie/es → đuôi -t: er wohnt." },
        { t: "fill", q: "Wir ___ in Hamburg.", opts: ["wohnen", "wohnt", "wohne"], a: 0, ex: "wir → giữ nguyên -en: wir wohnen." },
        { t: "fill", q: "Wie ___ Sie?", opts: ["heißen", "heißt", "heiße"], a: 0, ex: "Sie (lịch sự) → -en: Wie heißen Sie?" },
        { t: "fill", q: "Wie ___ du?", opts: ["heißt", "heißst", "heiße"], a: 0, ex: "heißen có gốc kết thúc bằng ß, nên du heißt (không thêm s)." },
        { t: "fill", q: "Ich komme ___ Vietnam.", opts: ["aus", "in", "von"], a: 0, ex: "Nói quê quán: kommen aus + tên nước." },
        { t: "fill", q: "Ich wohne ___ Hanoi.", opts: ["in", "aus", "zu"], a: 0, ex: "Nơi đang sống: wohnen in + thành phố." },
        { t: "mc", q: "Bạn gặp giám khảo lúc 10 giờ sáng. Bạn chào thế nào cho lịch sự?", opts: ["Guten Tag!", "Hallo!", "Tschüss!"], a: 0, ex: "Guten Tag là lời chào lịch sự ban ngày. Hallo chỉ dùng thân mật." },
        { t: "mc", q: "Với người lạ, bạn hỏi tên thế nào?", opts: ["Wie heißen Sie?", "Wie heißt du?", "Wer bist du?"], a: 0, ex: "Người lạ → dùng Sie: Wie heißen Sie?" },
        { t: "order", vi: "Tôi tên là Linh.", a: "Ich heiße Linh" },
        { t: "order", vi: "Bạn đến từ đâu?", a: "Woher kommst du" },
        { t: "order", vi: "Tôi sống ở Berlin.", a: "Ich wohne in Berlin" },
        { t: "order", vi: "Ông/bà sống ở đâu?", a: "Wo wohnen Sie" },
      ],
    },

    // ───────────────────────── 2. SỐ ĐẾM & SEIN ─────────────────────────
    {
      id: "a1-2",
      level: "A1",
      icon: "🔢",
      title: "Số đếm, tuổi & động từ sein",
      goal: "Đếm 0–100, nói tuổi, số điện thoại, dùng “sein” (là).",
      vocab: [
        { de: "null", vi: "0", pos: "số", ex: "null eins fünf", exVi: "không một năm" },
        { de: "eins", vi: "1", pos: "số", ex: "eins, zwei, drei", exVi: "một, hai, ba" },
        { de: "zwei", vi: "2", pos: "số", ex: "zwei Kinder", exVi: "hai đứa trẻ" },
        { de: "drei", vi: "3", pos: "số", ex: "drei Bücher", exVi: "ba quyển sách" },
        { de: "vier", vi: "4", pos: "số", ex: "vier Tage", exVi: "bốn ngày" },
        { de: "fünf", vi: "5", pos: "số", ex: "fünf Euro", exVi: "năm euro" },
        { de: "sechs", vi: "6", pos: "số", ex: "sechs Uhr", exVi: "sáu giờ" },
        { de: "sieben", vi: "7", pos: "số", ex: "sieben Tage", exVi: "bảy ngày" },
        { de: "acht", vi: "8", pos: "số", ex: "acht Stunden", exVi: "tám tiếng" },
        { de: "neun", vi: "9", pos: "số", ex: "neun Uhr", exVi: "chín giờ" },
        { de: "zehn", vi: "10", pos: "số", ex: "zehn Minuten", exVi: "mười phút" },
        { de: "elf", vi: "11", pos: "số", ex: "elf Spieler", exVi: "mười một cầu thủ" },
        { de: "zwölf", vi: "12", pos: "số", ex: "zwölf Monate", exVi: "mười hai tháng" },
        { de: "zwanzig", vi: "20", pos: "số", ex: "Ich bin zwanzig.", exVi: "Tôi hai mươi tuổi." },
        { de: "einundzwanzig", vi: "21", pos: "số", ex: "Er ist einundzwanzig Jahre alt.", exVi: "Anh ấy 21 tuổi." },
        { de: "hundert", vi: "100", pos: "số", ex: "hundert Euro", exVi: "một trăm euro" },
        { de: "alt", vi: "già, (bao nhiêu) tuổi", pos: "tính từ", ex: "Wie alt bist du?", exVi: "Bạn bao nhiêu tuổi?" },
        { de: "Jahr", art: "das", pl: "die Jahre", vi: "năm", ex: "Ich bin 25 Jahre alt.", exVi: "Tôi 25 tuổi." },
        { de: "Telefonnummer", art: "die", pl: "die Telefonnummern", vi: "số điện thoại", ex: "Wie ist deine Telefonnummer?", exVi: "Số điện thoại của bạn là gì?" },
        { de: "sein", vi: "thì, là, ở", pos: "động từ", ex: "Ich bin Student.", exVi: "Tôi là sinh viên." },
      ],
      grammar: `
        <h4>1. Số đếm</h4>
        <table class="gtable">
          <tr><td>0 null</td><td>1 eins</td><td>2 zwei</td><td>3 drei</td><td>4 vier</td></tr>
          <tr><td>5 fünf</td><td>6 sechs</td><td>7 sieben</td><td>8 acht</td><td>9 neun</td></tr>
          <tr><td>10 zehn</td><td>11 elf</td><td>12 zwölf</td><td>13 dreizehn</td><td>14 vierzehn</td></tr>
          <tr><td>15 fünfzehn</td><td>16 <b>sech</b>zehn</td><td>17 <b>sieb</b>zehn</td><td>18 achtzehn</td><td>19 neunzehn</td></tr>
        </table>
        <p>Hàng chục: 20 zwanzig · 30 drei<b>ß</b>ig · 40 vierzig · 50 fünfzig · 60 sech<b>zig</b> · 70 sieb<b>zig</b> · 80 achtzig · 90 neunzig · 100 hundert</p>
        <p class="tip">💡 Từ 21 trở đi, tiếng Đức đọc <b>hàng đơn vị trước</b>: 21 = <b>ein</b>-und-zwanzig (“một và hai mươi”), 35 = fünf-und-dreißig, 48 = acht-und-vierzig. Đây là chỗ hay nghe nhầm trong phần thi Hören!</p>
        <h4>2. Động từ sein (là, thì, ở): bất quy tắc, phải thuộc</h4>
        <table class="gtable">
          <tr><td>ich <b>bin</b></td><td>wir <b>sind</b></td></tr>
          <tr><td>du <b>bist</b></td><td>ihr <b>seid</b></td></tr>
          <tr><td>er/sie/es <b>ist</b></td><td>sie/Sie <b>sind</b></td></tr>
        </table>
        <h4>3. Hỏi tuổi, số điện thoại</h4>
        <table class="gtable">
          <tr><td data-say="Wie alt bist du?">Wie alt <b>bist</b> du?</td><td>Bạn bao nhiêu tuổi?</td></tr>
          <tr><td data-say="Ich bin dreiundzwanzig Jahre alt.">Ich <b>bin</b> 23 (Jahre alt).</td><td>Tôi 23 tuổi.</td></tr>
          <tr><td data-say="Wie ist Ihre Telefonnummer?">Wie <b>ist</b> Ihre Telefonnummer?</td><td>Số điện thoại của ông/bà là gì?</td></tr>
        </table>
        <p class="small">Người Đức thường đọc số điện thoại từng chữ số: 0176 = null-eins-sieben-sechs. Với 2 người hay nói <b>zwo</b> thay cho zwei để khỏi nhầm với drei.</p>
      `,
      exercises: [
        { t: "fill", q: "Ich ___ Student.", opts: ["bin", "bist", "ist"], a: 0, ex: "ich bin." },
        { t: "fill", q: "Wie alt ___ du?", opts: ["bist", "bin", "seid"], a: 0, ex: "du bist." },
        { t: "fill", q: "Sie ___ 30 Jahre alt. (cô ấy)", opts: ["ist", "sind", "bist"], a: 0, ex: "sie (cô ấy) giống er → ist." },
        { t: "fill", q: "Wir ___ aus Vietnam.", opts: ["sind", "seid", "ist"], a: 0, ex: "wir sind." },
        { t: "fill", q: "Ihr ___ sehr nett.", opts: ["seid", "sind", "ist"], a: 0, ex: "ihr seid (khác với wir sind)." },
        { t: "fill", q: "Wie ___ Ihre Telefonnummer?", opts: ["ist", "sind", "bin"], a: 0, ex: "Chủ ngữ là Telefonnummer (số ít) → ist." },
        { t: "mc", q: "Số <b>35</b> đọc là gì?", opts: ["fünfunddreißig", "dreiundfünfzig", "dreißigfünf"], a: 0, ex: "Đơn vị trước, chục sau: fünf-und-dreißig." },
        { t: "mc", q: "<b>siebzehn</b> là số mấy?", opts: ["17", "70", "7"], a: 0, ex: "sieb + zehn = 17. Chú ý: sieben mất “-en”." },
        { t: "mc", q: "<b>achtundvierzig</b> là số mấy?", opts: ["48", "84", "18"], a: 0, ex: "acht (8) und vierzig (40) = 48." },
        { t: "mc", q: "Số <b>16</b> viết đúng là…", opts: ["sechzehn", "sechszehn", "sechzig"], a: 0, ex: "16 = sechzehn (mất “s”). sechzig = 60." },
        { t: "mc", q: "Số <b>30</b> là…", opts: ["dreißig", "dreizig", "dreizehn"], a: 0, ex: "30 là ngoại lệ: dreißig (với ß)." },
        { t: "order", vi: "Tôi 25 tuổi.", a: "Ich bin 25 Jahre alt" },
        { t: "order", vi: "Bạn bao nhiêu tuổi?", a: "Wie alt bist du" },
        { t: "order", vi: "Chúng tôi là sinh viên.", a: "Wir sind Studenten" },
      ],
    },

    // ───────────────────────── 3. GIA ĐÌNH ─────────────────────────
    {
      id: "a1-3",
      level: "A1",
      icon: "👨‍👩‍👧",
      title: "Gia đình",
      goal: "Giới thiệu gia đình; hiểu der/die/das, mein/meine, động từ haben.",
      vocab: [
        { de: "Familie", art: "die", pl: "die Familien", vi: "gia đình", ex: "Meine Familie ist groß.", exVi: "Gia đình tôi đông người." },
        { de: "Vater", art: "der", pl: "die Väter", vi: "bố", ex: "Mein Vater heißt Nam.", exVi: "Bố tôi tên là Nam." },
        { de: "Mutter", art: "die", pl: "die Mütter", vi: "mẹ", ex: "Meine Mutter ist Ärztin.", exVi: "Mẹ tôi là bác sĩ." },
        { de: "Eltern", art: "die", plOnly: true, vi: "bố mẹ", ex: "Meine Eltern wohnen in Hanoi.", exVi: "Bố mẹ tôi sống ở Hà Nội." },
        { de: "Bruder", art: "der", pl: "die Brüder", vi: "anh/em trai", ex: "Mein Bruder ist 15.", exVi: "Em trai tôi 15 tuổi." },
        { de: "Schwester", art: "die", pl: "die Schwestern", vi: "chị/em gái", ex: "Meine Schwester studiert.", exVi: "Chị gái tôi đang học đại học." },
        { de: "Geschwister", art: "die", plOnly: true, vi: "anh chị em", ex: "Hast du Geschwister?", exVi: "Bạn có anh chị em không?" },
        { de: "Kind", art: "das", pl: "die Kinder", vi: "đứa trẻ, con", ex: "Das Kind ist drei Jahre alt.", exVi: "Đứa trẻ ba tuổi." },
        { de: "Sohn", art: "der", pl: "die Söhne", vi: "con trai", ex: "Unser Sohn heißt Paul.", exVi: "Con trai chúng tôi tên là Paul." },
        { de: "Tochter", art: "die", pl: "die Töchter", vi: "con gái", ex: "Meine Tochter ist klein.", exVi: "Con gái tôi còn nhỏ." },
        { de: "Großvater", art: "der", pl: "die Großväter", vi: "ông", ex: "Mein Großvater ist 80.", exVi: "Ông tôi 80 tuổi." },
        { de: "Großmutter", art: "die", pl: "die Großmütter", vi: "bà", ex: "Meine Großmutter kocht gut.", exVi: "Bà tôi nấu ăn ngon." },
        { de: "Mann", art: "der", pl: "die Männer", vi: "người đàn ông, chồng", ex: "Das ist mein Mann.", exVi: "Đây là chồng tôi." },
        { de: "Frau", art: "die", pl: "die Frauen", vi: "người phụ nữ, vợ", ex: "Das ist meine Frau.", exVi: "Đây là vợ tôi." },
        { de: "verheiratet", vi: "đã kết hôn", pos: "tính từ", ex: "Ich bin verheiratet.", exVi: "Tôi đã kết hôn." },
        { de: "ledig", vi: "độc thân", pos: "tính từ", ex: "Mein Bruder ist ledig.", exVi: "Anh trai tôi độc thân." },
        { de: "haben", vi: "có", pos: "động từ", ex: "Ich habe zwei Kinder.", exVi: "Tôi có hai con." },
      ],
      grammar: `
        <h4>1. Giống của danh từ: der, die, das</h4>
        <p>Mỗi danh từ tiếng Đức có một giống. Mạo từ xác định (“cái/con… này”) đi theo giống đó:</p>
        <table class="gtable">
          <tr><th>Giống</th><th>Mạo từ</th><th>Ví dụ</th></tr>
          <tr><td>đực</td><td><b class="der">der</b></td><td>der Vater, der Bruder</td></tr>
          <tr><td>cái</td><td><b class="die">die</b></td><td>die Mutter, die Schwester</td></tr>
          <tr><td>trung</td><td><b class="das">das</b></td><td>das Kind</td></tr>
          <tr><td>số nhiều</td><td><b class="die">die</b></td><td>die Eltern, die Kinder</td></tr>
        </table>
        <p class="tip">💡 Giống thường <b>không đoán được</b> bằng logic, nên luôn học danh từ <b>kèm mạo từ</b> như một khối: không học “Kind” mà học “das Kind”. Trong app, màu giúp bạn nhớ: <b class="der">der xanh</b>, <b class="die">die đỏ</b>, <b class="das">das xanh lá</b>.</p>
        <p class="small">Vài quy luật giúp đoán: từ chỉ nam giới thường là der, nữ giới thường là die, đuôi <b>-e</b> hay là die (die Familie, die Schule), đuôi <b>-chen</b> luôn là das (das Brötchen).</p>
        <h4>2. Của tôi, của bạn: mein / dein</h4>
        <table class="gtable">
          <tr><th></th><th>der / das</th><th>die / số nhiều</th></tr>
          <tr><td>của tôi</td><td><b>mein</b> Vater, mein Kind</td><td><b>meine</b> Mutter, meine Eltern</td></tr>
          <tr><td>của bạn (du)</td><td><b>dein</b> Bruder</td><td><b>deine</b> Schwester</td></tr>
          <tr><td>của ông/bà (Sie)</td><td><b>Ihr</b> Sohn</td><td><b>Ihre</b> Tochter</td></tr>
        </table>
        <p>Quy tắc: danh từ giống <b>die</b> hoặc <b>số nhiều</b> → thêm <b>-e</b>.</p>
        <h4>3. Động từ haben (có)</h4>
        <table class="gtable">
          <tr><td>ich <b>habe</b></td><td>wir <b>haben</b></td></tr>
          <tr><td>du <b>hast</b></td><td>ihr <b>habt</b></td></tr>
          <tr><td>er/sie/es <b>hat</b></td><td>sie/Sie <b>haben</b></td></tr>
        </table>
        <table class="gtable">
          <tr><td data-say="Hast du Geschwister?">Hast du Geschwister?</td><td>Bạn có anh chị em không?</td></tr>
          <tr><td data-say="Ja, ich habe eine Schwester.">Ja, ich habe eine Schwester.</td><td>Có, tôi có một chị gái.</td></tr>
        </table>
        <p class="small">Câu hỏi Có/Không: <b>động từ đứng đầu</b> câu (Hast du…?). Với danh từ giống đực, sau haben ta nói <b>einen</b>: Ich habe einen Bruder. (Bạn sẽ học kỹ ở bài “cách 4”.)</p>
      `,
      exercises: [
        { t: "fill", q: "___ Mutter heißt Lan.", opts: ["Meine", "Mein", "Meinen"], a: 0, ex: "die Mutter → meine." },
        { t: "fill", q: "___ Vater ist 50 Jahre alt.", opts: ["Mein", "Meine", "Meiner"], a: 0, ex: "der Vater → mein." },
        { t: "fill", q: "___ Eltern wohnen in Hue.", opts: ["Meine", "Mein", "Meines"], a: 0, ex: "Số nhiều → meine." },
        { t: "fill", q: "Wie heißt ___ Bruder? (của bạn)", opts: ["dein", "deine", "du"], a: 0, ex: "der Bruder → dein." },
        { t: "fill", q: "Ich ___ zwei Kinder.", opts: ["habe", "hast", "hat"], a: 0, ex: "ich habe." },
        { t: "fill", q: "___ du Geschwister?", opts: ["Hast", "Hat", "Habe"], a: 0, ex: "du hast. Câu hỏi Có/Không: động từ đứng đầu." },
        { t: "fill", q: "Mein Bruder ___ ein Kind.", opts: ["hat", "habt", "hast"], a: 0, ex: "er (mein Bruder) → hat." },
        { t: "fill", q: "Ihr ___ viele Bücher.", opts: ["habt", "haben", "hat"], a: 0, ex: "ihr habt." },
        { t: "mc", q: "Mạo từ của <b>Kind</b> là gì?", opts: ["das", "der", "die"], a: 0, ex: "das Kind (trung tính), dù là bé trai hay bé gái." },
        { t: "mc", q: "Danh từ số nhiều luôn dùng mạo từ nào?", opts: ["die", "der", "das"], a: 0, ex: "Mọi danh từ số nhiều đều dùng die: die Kinder, die Väter." },
        { t: "order", vi: "Bạn có anh chị em không?", a: "Hast du Geschwister" },
        { t: "order", vi: "Mẹ tôi tên là Lan.", a: "Meine Mutter heißt Lan" },
        { t: "order", vi: "Tôi đã kết hôn.", a: "Ich bin verheiratet" },
        { t: "order", vi: "Bố mẹ tôi sống ở Hà Nội.", a: "Meine Eltern wohnen in Hanoi" },
      ],
    },

    // ───────────────────────── 4. ĂN UỐNG ─────────────────────────
    {
      id: "a1-4",
      level: "A1",
      icon: "🥨",
      title: "Ăn uống & gọi món",
      goal: "Gọi đồ ăn uống, nói mình thích gì; ein/eine, kein/keine.",
      vocab: [
        { de: "Brot", art: "das", pl: "die Brote", vi: "bánh mì", ex: "Das Brot ist frisch.", exVi: "Bánh mì còn tươi." },
        { de: "Brötchen", art: "das", pl: "die Brötchen", vi: "bánh mì nhỏ", ex: "Zwei Brötchen, bitte.", exVi: "Cho hai bánh mì nhỏ." },
        { de: "Kaffee", art: "der", pl: "", vi: "cà phê", ex: "Der Kaffee ist heiß.", exVi: "Cà phê nóng." },
        { de: "Tee", art: "der", pl: "die Tees", vi: "trà", ex: "Ich trinke gern Tee.", exVi: "Tôi thích uống trà." },
        { de: "Milch", art: "die", pl: "", vi: "sữa", ex: "Die Milch ist kalt.", exVi: "Sữa lạnh." },
        { de: "Saft", art: "der", pl: "die Säfte", vi: "nước ép", ex: "Ein Saft, bitte.", exVi: "Cho một nước ép." },
        { de: "Apfel", art: "der", pl: "die Äpfel", vi: "quả táo", ex: "Der Apfel ist rot.", exVi: "Quả táo màu đỏ." },
        { de: "Ei", art: "das", pl: "die Eier", vi: "quả trứng", ex: "Ich esse ein Ei.", exVi: "Tôi ăn một quả trứng." },
        { de: "Reis", art: "der", pl: "", vi: "cơm, gạo", ex: "In Vietnam essen wir viel Reis.", exVi: "Ở Việt Nam chúng tôi ăn nhiều cơm." },
        { de: "Fleisch", art: "das", pl: "", vi: "thịt", ex: "Ich esse kein Fleisch.", exVi: "Tôi không ăn thịt." },
        { de: "Suppe", art: "die", pl: "die Suppen", vi: "súp, canh", ex: "Die Suppe ist lecker.", exVi: "Món súp ngon." },
        { de: "Frühstück", art: "das", pl: "", vi: "bữa sáng", ex: "Das Frühstück ist um acht.", exVi: "Bữa sáng lúc tám giờ." },
        { de: "essen", vi: "ăn", pos: "động từ", ex: "Was isst du gern?", exVi: "Bạn thích ăn gì?" },
        { de: "trinken", vi: "uống", pos: "động từ", ex: "Ich trinke Wasser.", exVi: "Tôi uống nước." },
        { de: "möchten", vi: "muốn (lịch sự)", pos: "động từ", ex: "Ich möchte einen Kaffee.", exVi: "Tôi muốn một ly cà phê." },
        { de: "gern", vi: "thích (làm gì)", pos: "trạng từ", ex: "Ich esse gern Pho.", exVi: "Tôi thích ăn phở." },
        { de: "lecker", vi: "ngon", pos: "tính từ", ex: "Das ist lecker!", exVi: "Ngon quá!" },
        { de: "Die Rechnung, bitte.", vi: "Cho xin hóa đơn.", pos: "câu", ex: "Entschuldigung, die Rechnung, bitte!", exVi: "Xin lỗi, cho xin hóa đơn!" },
      ],
      grammar: `
        <h4>1. Mạo từ không xác định: ein / eine (“một”)</h4>
        <table class="gtable">
          <tr><th>der</th><th>die</th><th>das</th><th>số nhiều</th></tr>
          <tr><td><b>ein</b> Apfel</td><td><b>eine</b> Suppe</td><td><b>ein</b> Ei</td><td>(không có) Äpfel</td></tr>
        </table>
        <h4>2. Phủ định danh từ: kein / keine (“không có”)</h4>
        <table class="gtable">
          <tr><th>der</th><th>die</th><th>das</th><th>số nhiều</th></tr>
          <tr><td><b>kein</b> Saft</td><td><b>keine</b> Milch</td><td><b>kein</b> Fleisch</td><td><b>keine</b> Eier</td></tr>
        </table>
        <p class="tip">💡 <b>kein</b> = “k” + ein. Dùng kein để phủ định danh từ: Ich esse <b>kein</b> Fleisch. Dùng <b>nicht</b> cho các trường hợp khác: Ich esse <b>nicht</b> gern. Das ist <b>nicht</b> lecker.</p>
        <h4>3. Gọi món với möchten</h4>
        <table class="gtable">
          <tr><td>ich <b>möchte</b></td><td>wir <b>möchten</b></td></tr>
          <tr><td>du <b>möchtest</b></td><td>ihr <b>möchtet</b></td></tr>
          <tr><td>er/sie/es <b>möchte</b></td><td>sie/Sie <b>möchten</b></td></tr>
        </table>
        <p>Sau möchten/essen/trinken (tân ngữ, cách 4), chỉ giống <b>đực</b> đổi: ein → <b>einen</b>, kein → <b>keinen</b>.</p>
        <table class="gtable">
          <tr><td data-say="Ich möchte einen Kaffee, bitte.">Ich möchte <b>einen</b> Kaffee, bitte.</td><td>(der Kaffee)</td></tr>
          <tr><td data-say="Ich möchte eine Suppe.">Ich möchte <b>eine</b> Suppe.</td><td>(die Suppe, không đổi)</td></tr>
          <tr><td data-say="Ich möchte ein Brötchen.">Ich möchte <b>ein</b> Brötchen.</td><td>(das Brötchen, không đổi)</td></tr>
        </table>
        <h4>4. essen: bất quy tắc với du, er</h4>
        <p>ich esse · du <b>isst</b> · er/sie/es <b>isst</b> · wir essen · ihr esst · sie/Sie essen</p>
        <h4>5. Thích làm gì: động từ + gern</h4>
        <p>Ich trinke <b>gern</b> Tee. (Tôi thích uống trà.) · Ich esse <b>nicht gern</b> Fisch. (Tôi không thích ăn cá.)</p>
      `,
      exercises: [
        { t: "fill", q: "Ich möchte ___ Kaffee, bitte.", opts: ["einen", "eine", "ein"], a: 0, ex: "der Kaffee làm tân ngữ → einen." },
        { t: "fill", q: "Ich möchte ___ Suppe.", opts: ["eine", "einen", "ein"], a: 0, ex: "die Suppe → eine (không đổi)." },
        { t: "fill", q: "Ich esse ___ Ei.", opts: ["ein", "eine", "einen"], a: 0, ex: "das Ei → ein (không đổi)." },
        { t: "fill", q: "Ich esse ___ Fleisch.", opts: ["kein", "nicht", "keine"], a: 0, ex: "Phủ định danh từ das Fleisch → kein." },
        { t: "fill", q: "Wir haben ___ Milch.", opts: ["keine", "kein", "nicht"], a: 0, ex: "die Milch → keine." },
        { t: "fill", q: "Das ist ___ lecker.", opts: ["nicht", "kein", "keine"], a: 0, ex: "Phủ định tính từ → nicht." },
        { t: "fill", q: "Was ___ du gern?", opts: ["isst", "esst", "esse"], a: 0, ex: "essen bất quy tắc: du isst." },
        { t: "fill", q: "Er ___ gern Reis.", opts: ["isst", "esst", "essen"], a: 0, ex: "er isst." },
        { t: "fill", q: "___ Sie einen Tee?", opts: ["Möchten", "Möchtest", "Möchte"], a: 0, ex: "Sie → möchten." },
        { t: "fill", q: "Ich trinke ___ Tee.", opts: ["gern", "gut", "lecker"], a: 0, ex: "Động từ + gern = thích làm gì." },
        { t: "mc", q: "Ở nhà hàng, bạn muốn thanh toán. Bạn nói…", opts: ["Die Rechnung, bitte.", "Guten Appetit!", "Ich möchte bitte."], a: 0, ex: "Die Rechnung, bitte = cho xin hóa đơn." },
        { t: "order", vi: "Tôi muốn một ly cà phê.", a: "Ich möchte einen Kaffee" },
        { t: "order", vi: "Tôi không ăn thịt.", a: "Ich esse kein Fleisch" },
        { t: "order", vi: "Bạn thích uống gì?", a: "Was trinkst du gern" },
      ],
    },
  ],
};
