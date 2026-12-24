/* 이름 궁합 한 장 — 계산·화면·카드 PNG
 * - 입력한 이름은 브라우저 메모리 안에서만 계산합니다. 서버 전송·저장·URL 기록 없음.
 * - 공유 링크(#r=정순-역순-관계)에는 점수와 관계만 담기고 이름은 담기지 않습니다.
 * - 브라우저 저장소를 쓰지 않습니다. 언어는 ?lang= 과 메모리에만.
 */
(function () {
  "use strict";

  var LANGS = window.NM_LANGS || ["ko", "en", "ja", "zh"];
  var LANG = window.NM_LANG || {};
  var RELS = ["love", "friend", "family", "work"];

  /* ============================================================
   * 1) 획수 표
   * ============================================================ */

  /* --- 한글: 자모 획수 (기본 자모) --- */
  var JAMO_BASE = {
    "ㄱ": 2, "ㄴ": 2, "ㄷ": 3, "ㄹ": 5, "ㅁ": 4, "ㅂ": 4, "ㅅ": 2, "ㅇ": 1,
    "ㅈ": 3, "ㅊ": 4, "ㅋ": 3, "ㅌ": 4, "ㅍ": 4, "ㅎ": 3,
    "ㅏ": 2, "ㅑ": 3, "ㅓ": 2, "ㅕ": 3, "ㅗ": 2, "ㅛ": 3, "ㅜ": 2, "ㅠ": 3, "ㅡ": 1, "ㅣ": 1
  };
  /* 겹자모·겹모음·겹받침은 기본 자모 획수를 더해 계산 */
  var JAMO_COMP = {
    "ㄲ": ["ㄱ", "ㄱ"], "ㄸ": ["ㄷ", "ㄷ"], "ㅃ": ["ㅂ", "ㅂ"], "ㅆ": ["ㅅ", "ㅅ"], "ㅉ": ["ㅈ", "ㅈ"],
    "ㅐ": ["ㅏ", "ㅣ"], "ㅒ": ["ㅑ", "ㅣ"], "ㅔ": ["ㅓ", "ㅣ"], "ㅖ": ["ㅕ", "ㅣ"],
    "ㅘ": ["ㅗ", "ㅏ"], "ㅙ": ["ㅗ", "ㅏ", "ㅣ"], "ㅚ": ["ㅗ", "ㅣ"],
    "ㅝ": ["ㅜ", "ㅓ"], "ㅞ": ["ㅜ", "ㅓ", "ㅣ"], "ㅟ": ["ㅜ", "ㅣ"], "ㅢ": ["ㅡ", "ㅣ"],
    "ㄳ": ["ㄱ", "ㅅ"], "ㄵ": ["ㄴ", "ㅈ"], "ㄶ": ["ㄴ", "ㅎ"], "ㄺ": ["ㄹ", "ㄱ"], "ㄻ": ["ㄹ", "ㅁ"],
    "ㄼ": ["ㄹ", "ㅂ"], "ㄽ": ["ㄹ", "ㅅ"], "ㄾ": ["ㄹ", "ㅌ"], "ㄿ": ["ㄹ", "ㅍ"], "ㅀ": ["ㄹ", "ㅎ"], "ㅄ": ["ㅂ", "ㅅ"]
  };
  var JAMO_VALUE = {};
  function jamoValue(j) {
    if (JAMO_VALUE[j] != null) return JAMO_VALUE[j];
    var v = null;
    if (JAMO_BASE[j] != null) v = JAMO_BASE[j];
    else if (JAMO_COMP[j]) {
      v = 0;
      for (var k = 0; k < JAMO_COMP[j].length; k++) v += jamoValue(JAMO_COMP[j][k]);
    }
    if (v != null) JAMO_VALUE[j] = v;
    return v;
  }

  var CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("");
  var JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split("");
  var JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ",
    "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

  function hangulInfo(code) {
    var s = code - 0xAC00;
    if (s < 0 || s > 11171) return null;
    var ci = Math.floor(s / 588), vi = Math.floor((s % 588) / 28), fi = s % 28;
    var parts = [], total = 0;
    var list = [CHO[ci], JUNG[vi]];
    if (JONG[fi]) list.push(JONG[fi]);
    for (var i = 0; i < list.length; i++) {
      var j = list[i], v = jamoValue(j);
      if (v == null) v = 1;
      parts.push({ l: j, n: v });
      total += v;
    }
    return { kind: "hangul", value: total, parts: parts, est: false };
  }

  /* --- 영문: 알파벳 숫자 (A=1 … I=9, J=1 …) --- */
  function latinInfo(ch) {
    var c = ch.toUpperCase().charCodeAt(0);
    if (c < 65 || c > 90) return null;
    return { kind: "latin", value: ((c - 65) % 9) + 1, parts: [{ l: ch.toUpperCase(), n: ((c - 65) % 9) + 1 }], est: false };
  }

  /* --- 일본어 가나 획수 --- */
  var HIRA_BASE = {
    "あ": 3, "い": 2, "う": 2, "え": 2, "お": 3, "か": 3, "き": 4, "く": 1, "け": 3, "こ": 2,
    "さ": 3, "し": 1, "す": 2, "せ": 3, "そ": 3, "た": 4, "ち": 3, "つ": 1, "て": 1, "と": 2,
    "な": 4, "に": 3, "ぬ": 2, "ね": 2, "の": 1, "は": 3, "ひ": 2, "ふ": 4, "へ": 1, "ほ": 4,
    "ま": 3, "み": 2, "む": 3, "め": 2, "も": 3, "や": 3, "ゆ": 2, "よ": 2,
    "ら": 2, "り": 2, "る": 1, "れ": 2, "ろ": 1, "わ": 2, "を": 3, "ん": 1
  };
  var KATA_BASE = {
    "ア": 2, "イ": 2, "ウ": 3, "エ": 3, "オ": 3, "カ": 2, "キ": 3, "ク": 2, "ケ": 3, "コ": 2,
    "サ": 3, "シ": 3, "ス": 2, "セ": 3, "ソ": 2, "タ": 3, "チ": 3, "ツ": 3, "テ": 3, "ト": 2,
    "ナ": 2, "ニ": 2, "ヌ": 2, "ネ": 4, "ノ": 1, "ハ": 2, "ヒ": 2, "フ": 1, "ヘ": 1, "ホ": 4,
    "マ": 2, "ミ": 3, "ム": 2, "メ": 2, "モ": 3, "ヤ": 2, "ユ": 2, "ヨ": 3,
    "ラ": 2, "リ": 2, "ル": 2, "レ": 1, "ロ": 1, "ワ": 2, "ヲ": 3, "ン": 2
  };
  /* 탁음(゛ +2) · 반탁음(゜ +1) · 작은 가나는 큰 가나와 같은 획수 */
  var HIRA_VOICED = {
    "が": ["か", 2], "ぎ": ["き", 2], "ぐ": ["く", 2], "げ": ["け", 2], "ご": ["こ", 2],
    "ざ": ["さ", 2], "じ": ["し", 2], "ず": ["す", 2], "ぜ": ["せ", 2], "ぞ": ["そ", 2],
    "だ": ["た", 2], "ぢ": ["ち", 2], "づ": ["つ", 2], "で": ["て", 2], "ど": ["と", 2],
    "ば": ["は", 2], "び": ["ひ", 2], "ぶ": ["ふ", 2], "べ": ["へ", 2], "ぼ": ["ほ", 2],
    "ぱ": ["は", 1], "ぴ": ["ひ", 1], "ぷ": ["ふ", 1], "ぺ": ["へ", 1], "ぽ": ["ほ", 1],
    "ゔ": ["う", 2],
    "ぁ": ["あ", 0], "ぃ": ["い", 0], "ぅ": ["う", 0], "ぇ": ["え", 0], "ぉ": ["お", 0],
    "っ": ["つ", 0], "ゃ": ["や", 0], "ゅ": ["ゆ", 0], "ょ": ["よ", 0], "ゎ": ["わ", 0]
  };
  var KATA_VOICED = {
    "ガ": ["カ", 2], "ギ": ["キ", 2], "グ": ["ク", 2], "ゲ": ["ケ", 2], "ゴ": ["コ", 2],
    "ザ": ["サ", 2], "ジ": ["シ", 2], "ズ": ["ス", 2], "ゼ": ["セ", 2], "ゾ": ["ソ", 2],
    "ダ": ["タ", 2], "ヂ": ["チ", 2], "ヅ": ["ツ", 2], "デ": ["テ", 2], "ド": ["ト", 2],
    "バ": ["ハ", 2], "ビ": ["ヒ", 2], "ブ": ["フ", 2], "ベ": ["ヘ", 2], "ボ": ["ホ", 2],
    "パ": ["ハ", 1], "ピ": ["ヒ", 1], "プ": ["フ", 1], "ペ": ["ヘ", 1], "ポ": ["ホ", 1],
    "ヴ": ["ウ", 2],
    "ァ": ["ア", 0], "ィ": ["イ", 0], "ゥ": ["ウ", 0], "ェ": ["エ", 0], "ォ": ["オ", 0],
    "ッ": ["ツ", 0], "ャ": ["ヤ", 0], "ュ": ["ユ", 0], "ョ": ["ヨ", 0], "ヮ": ["ワ", 0]
  };

  function kanaValue(ch) {
    if (HIRA_BASE[ch] != null) return HIRA_BASE[ch];
    if (KATA_BASE[ch] != null) return KATA_BASE[ch];
    if (HIRA_VOICED[ch]) return HIRA_BASE[HIRA_VOICED[ch][0]] + HIRA_VOICED[ch][1];
    if (KATA_VOICED[ch]) return KATA_BASE[KATA_VOICED[ch][0]] + KATA_VOICED[ch][1];
    return null;
  }

  /* --- 한자/중문: 주요 인명 한자 획수표 ---
   *  "글자숫자" 형식(공백 구분). 표에 없으면 유니코드 코드값 기반(1~9)으로 계산합니다. */
  var CJK_RAW =
    "王4 李7 张7 刘6 陈7 杨7 黄11 赵9 吴7 周8 徐10 孙6 马3 朱6 胡9 郭10 何7 高10 林8 罗8 郑8 梁11 谢12 宋7 唐10 许6 韩12 冯5 邓4 曹11 彭12 曾12 肖7 田5 董12 袁10 潘15 于3 蒋12 蔡14 余7 杜7 叶5 程12 苏7 魏17 吕6 丁2 任6 沈7 姚9 卢5 姜9 崔11 钟9 谭14 陆7 汪7 范8 金8 石5 廖14 贾10 夏10 韦9 付5 方4 白5 邹7 孟8 熊14 秦10 邱7 江6 尹4 薛16 闫6 段9 雷13 侯9 龙5 史5 陶10 黎15 贺9 顾10 毛4 郝9 邵7 万3 钱10 严7 武8 戴17 莫10 孔4 向6 汤6 常11 康11 赖13 文4 牛4 樊15 葛12 邢6 安6 齐6 易8 乔6 伍6 庞10 颜15 倪10 庄8 聂10 章11 鲁12 岳8 翟14 殷10 詹13 申5 欧8 耿10 关6 兰5 焦12 俞8 左5 柳9 甘5 祝9 包5 宁5 符11 舒12 阮6 柯9 纪6 梅11 童12 凌10 毕6 单8 季8 裴14 霍16 涂10 成6 苗8 谷7 盛11 曲6 翁10 冉5 骆9 蓝13 路13 游12 辛7 靳13 管14 柴10 蒙13 鲍13 华6 喻12 祁10 蒲13 房8 屈8 饶9 解13 牟6 艾5 尤4 阳6 时7 穆16 农6 司5 卓8 古5 吉6 缪14 简13 车4 项9 连7 芦7 麦7 褚13 娄9 窦13 戚11 岑7 景12 党10 宫9 费9 卜2 冷7 晏10 席10 卫3 米6 柏9 宗8 瞿18 桂10 全6 佟7 应7 臧14 闵12 苟8 邬6 边5 卞4 姬10 师6 和8 仇4 栾10 隋11 商11 刁2 沙7 荣9 巫7 寇11 桑10 郎8 甄13 丛5 仲6 虞13 敖10 巩6 明8 佘7 池6 查9 麻11 苑8 迟7 官8 封9 谈10 匡6 鞠17 惠12 荆9 乐5 冀16 郁8 胥9 南9 班10 储12 原10 栗10 燕16 楚13 劳7 谌11 奚10 皮5 粟12 蔺14 楼13 满13 闻9 厉5 伊6 区4 海10 花7 权6 强12 帅5 屠11 朴6 盖11 练11 廉13 禹9 井4 祖9 巴4 丰4 支4 卿10 国8 狄7 平5 计9 索10 宣9 晋10 相9 初7 云4 容10 敬12 来7 晁10 芮7 都10 普12 阙13 浦10 戈4 伏6 鹿11 薄16 邸8 雍13 辜12 羊6 阿7 乌4 母5 裘13 亓4 修9 赫14 杭8 况7 那6 宿11 鲜14 印5 隆11 茹9 诸10 战9 慕14 危6 玉5 银11 亢4 公4 哈9 湛12 宾10 戎6 勾4 茅8 利7 居8 揭12 干3 但5 尉11 冶7 斯12 元4 束7 檀16 衣6 信9 展10 阴6 智12 幸8 奉8 植12 衡16 富12 尧6 闭10 " +
    /* 중국 이름에 자주 쓰는 글자 */
    "小3 萱12 馨20 熙14 宙8 伟6 芳7 娜9 敏11 静14 丽7 磊15 军6 洋9 勇9 艳10 杰8 娟10 涛10 超12 秀7 霞17 刚10 英8 萍11 红6 玲9 芬7 彬11 斌11 宇6 浩10 轩7 涵11 梓11 欣8 怡8 婷12 雪11 慧15 琳12 佳8 思9 雨8 晨11 曦20 博12 睿14 泽8 铭11 哲10 凯8 翔12 然12 豪14 鑫24 淼12 焱12 垚9 子3 一1 可5 心4 月4 日4 天4 生5 东5 民5 建8 新13 永5 健10 福13 寿7 喜12 爱10 美9 好6 大3 多6 少4 太4 顺9 宝8 春9 秋9 冬5 草9 木4 森12 水4 火4 土3 风4 星9 辰7 光6 辉12 亮9 青8 绿11 黑12 紫12 彩11 虹9 菊11 竹6 松8 荷10 莲10 桃10 杏7 枫8 桐10 枝8 果8 实8 欢6 悦10 愉12 快7 稳14 定8 泰10 友4 善12 良7 仁4 义3 礼5 忠8 孝7 敢11 毅15 坚7 勤13 诚8 真10 德15 道12 理11 学8 书4 画8 琴12 棋12 诗8 词7 歌14 舞14 艺4 术5 能10 力2 行6 知8 识7 见4 闻9 想13 念8 意13 情11 感13 性8 格10 品9 质8 才3 俊9 雄12 壮6 志7 远7 耀20 誉13 名6 声7 望11 功5 胜12 昌8 旺8 隆11 发5 达6 飞3 升4 腾13 凤4 虎8 豹10 鹤15 鹏13 鸿11 雁12 蝶15 鱼8 龟7 兔8 猫11 狗8 象11 狮9 猴12 狼10 源13 河8 湖12 峰10 岩8 树9 泉9 清11 溪13 波8 浪10 川3 州6 洲9 岛10 岸8 港12 湾12 午4 晚11 夜8 宵10 晓10 曙17 祺12 祯10 祥10 瑞13 珍9 珠10 珊9 瑶14 琼12 璐17 瑾15 璟16 琪12 琦12 瑛12 玛7 玫8 环8 现8 琛12 琬12 媛12 嫣14 妍7 妙7 妤7 妮8 娅9 娇9 娴10 雅12 雯12 露21 霜17 雾13 电5 冰6 寒12 暖13 晴12 昕8 昊8 昱9 晟11 晗11 晖13 映9 昭9 晶12 朗10 晰12 " +
    /* 일본 이름 한자 */
    "愛13 葵12 茜9 綾12 咲9 桜10 詩8 雫11 栞10 凪6 凛15 莉10 菜11 華10 芽8 葉12 蘭19 心4 優17 結12 希7 望11 夢13 舞14 鈴13 音9 響20 絵12 弥8 笑10 恵10 礼5 義13 誠10 実8 充6 満12 輝15 晴12 空8 翼17 颯13 春9 冬5 雪11 風9 雲12 朝12 夕3 昼9 佳8 好6 子3 姫10 麗19 魅15 奈8 那7 紀9 記10 時10 武8 士3 之3 也3 哉9 乃2 介4 輔14 助7 茂8 繁17 栄9 秀7 傑12 剛10 猛11 祐10 裕12 正5 直8 吉6 祝9 佐7 藤18 橋16 渡12 辺5 野11 加5 原10 松8 本5 井4 上3 下3 北5 西6 東8 京8 市5 町7 村7 島10 崎11 沢7 浜10 岡8 関14 長4 尾7 坂7 宮9 内4 斎11 近7 遠13 柳9 矢5 部11 服8 岸8 塚12 奥12 久2 保9 多6 黒12 赤7 銀11 鉄13 広5 細11 丸3 円4 角7 左5 右5 外5 前9 後9 先6 池6 島10 林8 森12 石5";
  var CJK = {};
  (function () {
    var arr = CJK_RAW.split(/\s+/);
    for (var i = 0; i < arr.length; i++) {
      var tok = arr[i];
      if (!tok) continue;
      var m = /^(.)(\d+)$/.exec(tok);
      if (m) CJK[m[1]] = parseInt(m[2], 10);
    }
  })();

  function cjkInfo(ch) {
    var cp = ch.codePointAt(0);
    if (CJK[ch] != null) return { kind: "cjk", value: CJK[ch], parts: [{ l: ch, n: CJK[ch] }], est: false };
    /* 표에 없는 한자: 유니코드 코드값을 1~9로 접어 계산 */
    var v = (cp % 9) + 1;
    return { kind: "cjk", value: v, parts: [{ l: ch, n: v }], est: true };
  }

  /* ---------- 글자 판별 ---------- */
  function cleanChar(raw) {
    /* 라틴 문자 악센트 제거 (한글은 건드리지 않음) */
    var c = raw;
    var cp = c.codePointAt(0);
    if (cp >= 0x00C0 && cp <= 0x024F) {
      var d = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (d) c = d.charAt(0);
    }
    /* 반각 가타카나 → 전각 */
    if (cp >= 0xFF66 && cp <= 0xFF9D) {
      c = c.normalize("NFKC");
    }
    return c;
  }

  function isAllowedChar(ch) {
    var cp = ch.codePointAt(0);
    if (cp >= 0xAC00 && cp <= 0xD7A3) return true;          /* 한글 음절 */
    if (cp >= 0x3131 && cp <= 0x318E) return true;          /* 한글 호환 자모 */
    if ((cp >= 65 && cp <= 90) || (cp >= 97 && cp <= 122)) return true; /* A-Z a-z */
    if (cp >= 0x3041 && cp <= 0x3096) return true;          /* 히라가나 */
    if (cp >= 0x30A1 && cp <= 0x30FA) return true;          /* 가타카나 */
    if (cp >= 0x4E00 && cp <= 0x9FFF) return true;          /* CJK 통합 한자 */
    if (cp >= 0x3400 && cp <= 0x4DBF) return true;          /* CJK 확장 A */
    return false;
  }

  /* 이름 문자열 → 글자 배열 {ch, info} */
  function parseName(raw) {
    var src = String(raw == null ? "" : raw);
    var out = [];
    for (var i = 0; i < src.length; i++) {
      var code = src.charCodeAt(i);
      var ch;
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < src.length) {
        ch = src.substr(i, 2); i++;
      } else {
        ch = src.charAt(i);
      }
      ch = cleanChar(ch);
      var arr = Array.from ? Array.from(ch) : ch.split("");
      for (var k = 0; k < arr.length; k++) {
        var c = arr[k];
        if (!c || /\s/.test(c)) continue;
        if (!isAllowedChar(c)) continue;
        out.push(c);
      }
    }
    return out;
  }

  function charInfo(ch) {
    var cp = ch.codePointAt(0);
    if (cp >= 0xAC00 && cp <= 0xD7A3) {
      var h = hangulInfo(cp);
      if (h) return h;
    }
    if (cp >= 0x3131 && cp <= 0x318E) {
      var v = jamoValue(ch);
      if (v != null) return { kind: "hangul", value: v, parts: [{ l: ch, n: v }], est: false };
    }
    var li = latinInfo(ch);
    if (li) return li;
    if ((cp >= 0x3041 && cp <= 0x3096) || (cp >= 0x30A1 && cp <= 0x30FA)) {
      var kv = kanaValue(ch);
      if (kv != null) return { kind: "kana", value: kv, parts: [{ l: ch, n: kv }], est: false };
    }
    if ((cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0x3400 && cp <= 0x4DBF)) return cjkInfo(ch);
    return null;
  }

  function analyzeName(raw) {
    var chars = parseName(raw);
    var items = [];
    for (var i = 0; i < chars.length; i++) {
      var info = charInfo(chars[i]);
      if (info) items.push({ ch: chars[i], info: info });
    }
    return items;
  }

  /* ---------- 피라미드 ---------- */
  function interleave(A, B) {
    var out = [], n = Math.max(A.length, B.length);
    for (var i = 0; i < n; i++) {
      if (i < A.length) out.push({ who: "A", info: A[i].info, ch: A[i].ch });
      if (i < B.length) out.push({ who: "B", info: B[i].info, ch: B[i].ch });
    }
    return out;
  }

  function buildPyramid(base) {
    var rows = [base.slice()];
    while (rows[rows.length - 1].length > 2) {
      var prev = rows[rows.length - 1], next = [];
      for (var i = 0; i < prev.length - 1; i++) next.push((prev[i] + prev[i + 1]) % 10);
      rows.push(next);
    }
    var last = rows[rows.length - 1];
    var score = ((last[0] % 10) * 10) + (last[1] % 10);
    return { rows: rows, score: score };
  }

  function computePair(aStr, bStr) {
    var A = analyzeName(aStr), B = analyzeName(bStr);
    var baseF = interleave(A, B).map(function (x) { return x.info.value; });
    var baseR = interleave(B, A).map(function (x) { return x.info.value; });
    var fwd = buildPyramid(baseF);
    var rev = buildPyramid(baseR);
    var cellsF = interleave(A, B), cellsR = interleave(B, A);
    return { A: A, B: B, fwd: fwd, rev: rev, cellsF: cellsF, cellsR: cellsR };
  }

  /* ---------- 등급 ---------- */
  var THRESH = [90, 80, 70, 60, 50, 40, 30, 0];
  function gradeIndex(score) {
    for (var i = 0; i < THRESH.length; i++) if (score >= THRESH[i]) return i;
    return THRESH.length - 1;
  }
  function gradeOf(score) {
    var dict = LANG[LANG_CODE] || LANG.ko;
    var idx = gradeIndex(score);
    return dict.grades[idx] || dict.grades[dict.grades.length - 1];
  }
  function tipOf(rel, score) {
    var dict = LANG[LANG_CODE] || LANG.ko;
    var band = score >= 80 ? "hi" : (score >= 50 ? "mid" : "lo");
    var t = dict.tips[rel] || dict.tips.love;
    return t[band];
  }

  /* ============================================================
   * 2) 언어
   * ============================================================ */
  var LANG_CODE = "ko";

  function normLang(v) {
    v = String(v || "").toLowerCase();
    if (v === "ko" || v === "kr" || v === "ko-kr") return "ko";
    if (v === "en" || v === "en-us" || v === "en-gb" || v.indexOf("en-") === 0) return "en";
    if (v === "ja" || v === "jp" || v === "ja-jp") return "ja";
    if (v === "zh" || v === "zh-cn" || v === "zh-hans" || v === "cn" || v === "zh-tw" || v === "zh-hk" || v.indexOf("zh-") === 0) return "zh";
    return null;
  }

  function detectLang() {
    var q = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (q) return normLang(q) || "ko";
    var navs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < navs.length; i++) {
      var l = normLang(navs[i]);
      if (l) return l;
    }
    return "en";
  }

  function t(key) {
    var dict = LANG[LANG_CODE] || LANG.ko;
    return (dict.ui && dict.ui[key] != null) ? dict.ui[key] : ((LANG.ko.ui[key] != null) ? LANG.ko.ui[key] : key);
  }

  function fmt(key, vars) {
    var s = t(key);
    for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.replace("{" + k + "}", vars[k]);
    return s;
  }

  function applyI18n() {
    var dict = LANG[LANG_CODE] || LANG.ko;
    document.documentElement.setAttribute("lang", LANG_CODE === "zh" ? "zh-CN" : LANG_CODE);
    document.title = dict.docTitle;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", dict.docDesc);
    var els = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute("data-i18n");
      if (dict.ui[k] != null) els[i].textContent = dict.ui[k];
    }
    var phs = document.querySelectorAll("[data-i18n-ph]");
    for (var j = 0; j < phs.length; j++) {
      var pk = phs[j].getAttribute("data-i18n-ph");
      if (dict.ui[pk] != null) phs[j].setAttribute("placeholder", dict.ui[pk]);
    }
    var ars = document.querySelectorAll("[data-i18n-aria]");
    for (var a = 0; a < ars.length; a++) {
      var ak = ars[a].getAttribute("data-i18n-aria");
      if (dict.ui[ak] != null) ars[a].setAttribute("aria-label", dict.ui[ak]);
    }
    var brand = document.getElementById("brand-link");
    if (brand) brand.setAttribute("aria-label", t("brand") + " — " + (LANG_CODE === "ko" ? "처음으로" : LANG_CODE === "ja" ? "最初へ" : LANG_CODE === "zh" ? "回到首页" : "Home"));
    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var b = 0; b < btns.length; b++) {
      var on = btns[b].getAttribute("data-lang-btn") === LANG_CODE;
      btns[b].classList.toggle("is-active", on);
      btns[b].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function langUrl(lang) {
    var q = lang === "ko" ? "" : ("?lang=" + lang);
    return location.pathname + q + (location.hash || "");
  }

  function setLang(lang, opts) {
    if (LANGS.indexOf(lang) === -1) return;
    var prev = LANG_CODE;
    LANG_CODE = lang;
    applyI18n();
    if (!opts || opts.updateUrl !== false) {
      try { history.replaceState(null, "", langUrl(lang)); } catch (e) {}
    }
    renderPreview();
    if (state.result && state.view === "result") renderResultDynamic();
    if (state.shared && state.view === "shared") fillShared(state.shared);
    if (prev !== lang && window.gtag) { try { window.gtag("event", "namematch_lang_change"); } catch (e) {} }
  }

  /* ============================================================
   * 3) 상태 & DOM
   * ============================================================ */
  var $ = function (id) { return document.getElementById(id); };
  var state = {
    view: "home",
    rel: "love",
    result: null,       /* computePair 결과 */
    order: "fwd",       /* fwd | rev */
    animTimers: [],
    animDone: false,
    shared: null
  };

  function pad2(n) { n = Math.max(0, Math.min(99, Number(n) || 0)); return (n < 10 ? "0" : "") + n; }

  function clearTimers() {
    while (state.animTimers.length) clearTimeout(state.animTimers.pop());
  }

  function showView(name) {
    state.view = name;
    document.body.setAttribute("data-view", name);
    var views = ["home", "result", "shared"];
    for (var i = 0; i < views.length; i++) {
      var el = $("view-" + views[i]);
      if (el) el.hidden = (views[i] !== name);
    }
    window.scrollTo(0, 0);
  }

  /* ---------- 랜딩 예시 카드 ---------- */
  function renderPreview() {
    var names = t("pvNames");
    var parts = names.split(" × ");
    var a = parts[0] || "민수", b = parts[1] || "지영";
    var res = computePair(a, b);
    var score = res.fwd.score;
    $("pv-names").textContent = names;
    $("pv-score").textContent = pad2(score);
    $("pv-grade").textContent = gradeOf(score).name;
    var holder = $("pv-pyramid");
    holder.innerHTML = "";
    var rows = res.fwd.rows;
    var start = Math.max(0, rows.length - 5);
    for (var r = start; r < rows.length; r++) {
      var row = document.createElement("div");
      row.className = "pyr-row-mini" + (r === rows.length - 1 ? " is-final" : "");
      for (var c = 0; c < rows[r].length; c++) {
        var cell = document.createElement("span");
        cell.className = "pyr-mini-cell" + (r === 0 && res.cellsF[c] && res.cellsF[c].who === "B" ? " who-b" : "");
        cell.textContent = rows[r][c];
        row.appendChild(cell);
      }
      holder.appendChild(row);
    }
  }

  /* ---------- 결과 렌더 ---------- */
  function currentOrder() {
    return state.order === "rev" ? "rev" : "fwd";
  }
  function orderNames() {
    var nm = state.result.names;
    return state.order === "rev" ? (nm.b + " × " + nm.a) : (nm.a + " × " + nm.b);
  }
  function currentPyramid() {
    return state.result[state.order === "rev" ? "rev" : "fwd"];
  }
  function currentCells() {
    return state.result[state.order === "rev" ? "cellsR" : "cellsF"];
  }

  function renderResultStatic() {
    var res = state.result;
    $("result-names").textContent = orderNames();
    $("result-rel").textContent = t("rel." + state.rel);
    $("result-grade").textContent = gradeOf(currentPyramid().score).name;
    $("result-line").textContent = gradeOf(currentPyramid().score).line;
    $("result-tip").textContent = tipOf(state.rel, currentPyramid().score);
    $("order-scores").textContent = fmt("result.orderFmt", { a: pad2(res.fwd.score), b: pad2(res.rev.score) });
  }

  function renderResultDynamic() {
    if (!state.result) return;
    renderResultStatic();
    renderBreakdown();
    renderPyramidTable();
    if (state.animDone) renderPyramidInstant();
    else renderPyramidAnimated(false);
  }

  function setScoreDisplay(score) {
    $("result-score").textContent = pad2(score);
  }

  /* 피라미드: 줄마다 톡톡 내려오는 애니메이션 */
  function renderPyramidAnimated(fast) {
    clearTimers();
    var pyr = $("pyramid");
    pyr.innerHTML = "";
    var pyr2 = currentPyramid();
    var rows = pyr2.rows;
    var cells0 = currentCells();
    var n0 = rows[0].length;
    /* 칸 크기는 가장 긴 줄에 맞춤 */
    var cell = Math.max(15, Math.min(34, Math.floor(342 / n0) - 3));
    pyr.style.setProperty("--cell", cell + "px");
    pyr.style.setProperty("--cell-font", Math.max(11, Math.round(cell * 0.5)) + "px");
    var rowEls = [];
    for (var r = 0; r < rows.length; r++) {
      var row = document.createElement("div");
      row.className = "pyr-row" + (r === rows.length - 1 ? " is-final" : "") + (r === 0 ? " is-base" : "");
      for (var c = 0; c < rows[r].length; c++) {
        var s = document.createElement("span");
        s.className = "pyr-cell" +
          (r === 0 ? (cells0[c] && cells0[c].who === "B" ? " who-b" : " who-a") : "") +
          (r === rows.length - 1 ? " is-score" : "");
        s.style.setProperty("--i", c);
        s.textContent = rows[r][c];
        row.appendChild(s);
      }
      pyr.appendChild(row);
      rowEls.push(row);
    }
    var reduce = false;
    try { reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    if (reduce) { revealAll(true); return; }
    $("btn-skip-anim").hidden = false;
    var perRow = fast ? 60 : Math.max(70, Math.min(240, Math.round(1700 / rows.length)));
    var scoreTarget = pyr2.score;
    setScoreDisplay(0);
    $("result-hero").classList.add("is-pending");
    for (var k = 0; k < rowEls.length; k++) {
      (function (idx) {
        var tm = setTimeout(function () {
          rowEls[idx].classList.add("is-in");
          if (idx === rowEls.length - 1) {
            var tm2 = setTimeout(function () {
              $("result-hero").classList.remove("is-pending");
              countUp(scoreTarget, fast ? 300 : 520);
              state.animDone = true;
              $("btn-skip-anim").hidden = true;
            }, fast ? 90 : 230);
            state.animTimers.push(tm2);
          }
        }, fast ? idx * perRow : 120 + idx * perRow);
        state.animTimers.push(tm);
      })(k);
    }
  }

  function revealAll(instant) {
    clearTimers();
    var rows = document.querySelectorAll("#pyramid .pyr-row");
    for (var i = 0; i < rows.length; i++) rows[i].classList.add("is-in");
    $("result-hero").classList.remove("is-pending");
    state.animDone = true;
    setScoreDisplay(currentPyramid().score);
    $("btn-skip-anim").hidden = true;
  }

  function renderPyramidInstant() {
    clearTimers();
    var pyr = $("pyramid");
    var pyr2 = currentPyramid();
    var rows = pyr2.rows;
    var cells0 = currentCells();
    var n0 = rows[0].length;
    var cell = Math.max(15, Math.min(34, Math.floor(342 / n0) - 3));
    pyr.style.setProperty("--cell", cell + "px");
    pyr.style.setProperty("--cell-font", Math.max(11, Math.round(cell * 0.5)) + "px");
    pyr.innerHTML = "";
    for (var r = 0; r < rows.length; r++) {
      var row = document.createElement("div");
      row.className = "pyr-row is-in" + (r === rows.length - 1 ? " is-final" : "") + (r === 0 ? " is-base" : "");
      for (var c = 0; c < rows[r].length; c++) {
        var s = document.createElement("span");
        s.className = "pyr-cell" +
          (r === 0 ? (cells0[c] && cells0[c].who === "B" ? " who-b" : " who-a") : "") +
          (r === rows.length - 1 ? " is-score" : "");
        s.style.setProperty("--i", 0);
        s.textContent = rows[r][c];
        row.appendChild(s);
      }
      pyr.appendChild(row);
    }
    $("result-hero").classList.remove("is-pending");
    setScoreDisplay(pyr2.score);
    $("btn-skip-anim").hidden = true;
    renderPyramidTable();
  }

  function countUp(target, dur) {
    var el = $("result-score");
    var start = null;
    function step(ts) {
      if (start == null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pad2(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = pad2(target);
    }
    if (window.requestAnimationFrame) requestAnimationFrame(step);
    else el.textContent = pad2(target);
  }

  function renderPyramidTable() {
    var tbl = $("pyramid-table");
    tbl.innerHTML = "";
    var rows = currentPyramid().rows;
    var thead = document.createElement("thead");
    var trh = document.createElement("tr");
    var th1 = document.createElement("th"); th1.textContent = t("pyramid.step");
    var th2 = document.createElement("th"); th2.textContent = t("pyramid.nums");
    trh.appendChild(th1); trh.appendChild(th2); thead.appendChild(trh); tbl.appendChild(thead);
    var tb = document.createElement("tbody");
    for (var r = rows.length - 1; r >= 0; r--) {
      var tr = document.createElement("tr");
      var td1 = document.createElement("td"); td1.textContent = fmt("pyramid.row", { n: rows.length - r });
      var td2 = document.createElement("td"); td2.className = "nums"; td2.textContent = rows[r].join("  ");
      tr.appendChild(td1); tr.appendChild(td2); tb.appendChild(tr);
    }
    tbl.appendChild(tb);
  }

  function renderBreakdown() {
    var wrap = $("breakdown");
    wrap.innerHTML = "";
    var res = state.result;
    var groups = [
      { label: t("breakdown.a"), items: res.A },
      { label: t("breakdown.b"), items: res.B }
    ];
    for (var g = 0; g < groups.length; g++) {
      var grp = document.createElement("div");
      grp.className = "bd-group";
      var lab = document.createElement("p");
      lab.className = "bd-label";
      lab.textContent = groups[g].label;
      grp.appendChild(lab);
      var list = document.createElement("div");
      list.className = "bd-list";
      var items = groups[g].items;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var line = document.createElement("div");
        line.className = "bd-line" + (it.info.est ? " is-est" : "");
        var ch = document.createElement("span"); ch.className = "bd-ch"; ch.textContent = it.ch;
        line.appendChild(ch);
        var eq = document.createElement("span"); eq.className = "bd-eq"; eq.textContent = "=";
        line.appendChild(eq);
        for (var p = 0; p < it.info.parts.length; p++) {
          if (p > 0) {
            var plus = document.createElement("span"); plus.className = "bd-plus"; plus.textContent = "+";
            line.appendChild(plus);
          }
          var part = document.createElement("span"); part.className = "bd-part";
          part.textContent = it.info.parts[p].l;
          var num = document.createElement("b"); num.textContent = String(it.info.parts[p].n);
          part.appendChild(num);
          line.appendChild(part);
        }
        var total = document.createElement("span"); total.className = "bd-total";
        total.textContent = "= " + it.info.value;
        line.appendChild(total);
        if (it.info.est) {
          var es = document.createElement("span"); es.className = "bd-est"; es.textContent = t("breakdown.est");
          line.appendChild(es);
        }
        list.appendChild(line);
      }
      grp.appendChild(list);
      wrap.appendChild(grp);
    }
  }

  /* ---------- 계산 실행 ---------- */
  function setError(msg) {
    var el = $("form-error");
    if (!msg) { el.hidden = true; el.textContent = ""; return; }
    el.textContent = msg; el.hidden = false;
  }

  function onSubmit(ev) {
    if (ev) ev.preventDefault();
    var rawA = $("name-a").value, rawB = $("name-b").value;
    var charsA = parseName(rawA), charsB = parseName(rawB);
    if (!charsA.length || !charsB.length) {
      if (!charsA.length && !charsB.length) setError(t("form.errEmpty"));
      else setError(t("form.errNone"));
      return;
    }
    if (charsA.length > 12 || charsB.length > 12) { setError(t("form.errLong")); return; }
    var A = analyzeName(rawA), B = analyzeName(rawB);
    if (!A.length || !B.length) { setError(t("form.errNone")); return; }
    setError("");
    var nameStrA = A.map(function (x) { return x.ch; }).join("");
    var nameStrB = B.map(function (x) { return x.ch; }).join("");
    state.result = computePair(nameStrA, nameStrB);
    state.result.names = { a: nameStrA, b: nameStrB };
    state.order = "fwd";
    state.animDone = false;
    renderResultStatic();
    renderBreakdown();
    renderPyramidTable();
    showView("result");
    writeHash();
    renderPyramidAnimated(false);
    if (window.gtag) { try { window.gtag("event", "namematch_result"); } catch (e) {} }
  }

  function writeHash() {
    var res = state.result;
    var h = "#r=" + res.fwd.score + "-" + res.rev.score + "-" + state.rel;
    try { history.replaceState(null, "", langUrl(LANG_CODE).replace(/#.*$/, "") + h); } catch (e) {}
  }

  function clearHash() {
    try { history.replaceState(null, "", langUrl(LANG_CODE).replace(/#.*$/, "")); } catch (e) {}
  }

  function swapOrder() {
    if (!state.result) return;
    state.order = state.order === "fwd" ? "rev" : "fwd";
    state.animDone = false;
    renderResultStatic();
    renderPyramidTable();
    renderPyramidAnimated(true);
    if (window.gtag) { try { window.gtag("event", "namematch_swap"); } catch (e) {} }
  }

  /* ---------- 공유 결과 ---------- */
  function parseHash() {
    var m = /^#r=(\d{1,2})-(\d{1,2})-(love|friend|family|work)$/.exec(location.hash || "");
    if (!m) return null;
    var f = parseInt(m[1], 10), r = parseInt(m[2], 10);
    if (f > 99 || r > 99) return null;
    return { fwd: f, rev: r, rel: m[3] };
  }

  function fillShared(sh) {
    state.shared = sh;
    $("shared-rel").textContent = t("rel." + sh.rel);
    $("shared-score").textContent = pad2(sh.fwd);
    $("shared-grade").textContent = gradeOf(sh.fwd).name;
    $("shared-line").textContent = gradeOf(sh.fwd).line;
    $("shared-tip").textContent = tipOf(sh.rel, sh.fwd);
    $("shared-orders").textContent = fmt("result.orderFmt", { a: pad2(sh.fwd), b: pad2(sh.rev) });
  }

  /* ============================================================
   * 4) 결과 카드 PNG (1080×1350)
   * ============================================================ */
  var C = {
    navy: "#172040", navy2: "#26315C", cream: "#FFF9F2", white: "#FFFFFF",
    pink: "#FFC2D1", pinkSoft: "#FFE6EC", coral: "#EF5970", coralDeep: "#D93F58",
    ink: "#1B2445", sub: "#5E6788", line: "#EFD8E0", grid: "rgba(23,32,64,0.055)", gold: "#FFD166"
  };
  var FONT_STACK = "'Noto Sans CJK KR','Noto Sans KR','Malgun Gothic','Apple SD Gothic Neo','Hiragino Sans',sans-serif";

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitFont(ctx, text, maxW, startSize, weight) {
    var size = startSize;
    for (var i = 0; i < 40; i++) {
      ctx.font = weight + " " + size + "px " + FONT_STACK;
      if (ctx.measureText(text).width <= maxW) break;
      size -= 2;
      if (size < 12) break;
    }
    return size;
  }

  function wrapLines(ctx, text, maxW) {
    var lines = [], cur = "";
    var parts = String(text).split(" ");
    for (var p = 0; p < parts.length; p++) {
      var word = parts[p];
      if (!word) continue;
      if (ctx.measureText(word).width <= maxW) {
        var trial = cur ? (cur + " " + word) : word;
        if (cur && ctx.measureText(trial).width > maxW) { lines.push(cur); cur = word; }
        else cur = trial;
      } else {
        /* 공백 없는 긴 단어(한·중·일)는 글자 단위로 줄바꿈 */
        for (var i = 0; i < word.length; i++) {
          var ch = word.charAt(i);
          if (cur && ctx.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; }
          else cur += ch;
        }
        cur += " ";
      }
    }
    if (cur.replace(/\s+$/, "")) lines.push(cur.replace(/\s+$/, ""));
    return lines;
  }

  function drawHeart(ctx, cx, cy, s, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s / 48, s / 48);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-12, 6, -12, -6, -6, -7.5);
    ctx.bezierCurveTo(-3, -8.2, -1, -7, 0, -5);
    ctx.bezierCurveTo(1, -7, 3, -8.2, 6, -7.5);
    ctx.bezierCurveTo(12, -6, 12, 6, 0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCard() {
    var res = state.result;
    if (!res) return;
    var withNames = $("chk-names").checked;
    var pyr = currentPyramid();
    var score = pyr.score;
    var W = 1080, H = 1350;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d");

    /* 배경: 크림 모눈종이 */
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
    for (var gx = 30; gx < W; gx += 54) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (var gy = 30; gy < H; gy += 54) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    /* 상단 네이비 띠 */
    ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W, 190);
    /* 하트 로고 */
    roundRect(ctx, 66, 56, 78, 78, 22); ctx.fillStyle = "#2C3868"; ctx.fill();
    drawHeart(ctx, 105, 92, 44, C.pink);
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(136, 68, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.font = "700 40px " + FONT_STACK;
    ctx.fillText(t("card.kicker"), 168, 86);
    ctx.fillStyle = C.pink; ctx.font = "400 24px " + FONT_STACK;
    ctx.fillText(t("card.sub"), 169, 126);

    /* 중앙 흰 카드 */
    ctx.save();
    ctx.shadowColor = "rgba(23,32,64,0.16)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    roundRect(ctx, 70, 226, W - 140, 834, 44);
    ctx.fillStyle = C.white; ctx.fill();
    ctx.restore();
    roundRect(ctx, 70, 226, W - 140, 834, 44);
    ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.stroke();

    /* 이름 (또는 비공개) */
    var nameText = withNames ? orderNames() : t("card.hidden");
    var nameSize = fitFont(ctx, nameText, W - 240, 60, "700");
    ctx.fillStyle = withNames ? C.ink : C.sub;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 " + nameSize + "px " + FONT_STACK;
    ctx.fillText(nameText, W / 2, 302);

    /* 관계 칩 */
    var relText = t("rel." + state.rel);
    ctx.font = "700 27px " + FONT_STACK;
    var relW = ctx.measureText(relText).width + 56;
    roundRect(ctx, W / 2 - relW / 2, 342, relW, 50, 25);
    ctx.fillStyle = C.pinkSoft; ctx.fill();
    ctx.fillStyle = C.coralDeep; ctx.fillText(relText, W / 2, 368);

    /* 점수 */
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var scText = pad2(score);
    ctx.font = "800 232px " + FONT_STACK;
    var scW = ctx.measureText(scText).width;
    ctx.font = "800 92px " + FONT_STACK;
    var pctW = ctx.measureText("%").width;
    var totalW = scW + 10 + pctW;
    var sx = W / 2 - totalW / 2;
    ctx.fillStyle = C.coral; ctx.font = "800 232px " + FONT_STACK;
    ctx.textAlign = "left";
    ctx.fillText(scText, sx, 560);
    ctx.fillStyle = C.navy; ctx.font = "800 92px " + FONT_STACK;
    ctx.fillText("%", sx + scW + 10, 606);

    /* 등급 배지 */
    var grade = gradeOf(score);
    ctx.font = "700 42px " + FONT_STACK;
    var gw = ctx.measureText(grade.name).width + 84;
    roundRect(ctx, W / 2 - gw / 2, 712, gw, 80, 40);
    ctx.fillStyle = C.navy; ctx.fill();
    ctx.fillStyle = C.pink; ctx.textAlign = "center";
    ctx.fillText(grade.name, W / 2, 754);

    /* 한 줄 코멘트 */
    ctx.fillStyle = C.ink; ctx.font = "700 34px " + FONT_STACK;
    var lines = wrapLines(ctx, grade.line, W - 280);
    if (lines.length > 2) lines = lines.slice(0, 2);
    var ly = lines.length > 1 ? 850 : 874;
    for (var l = 0; l < lines.length; l++) ctx.fillText(lines[l], W / 2, ly + l * 44);

    /* 피라미드 (카드 아래쪽) */
    var rows = pyr.rows;
    var startRow = Math.max(0, rows.length - 4);
    var py = 952;
    var baseLen = rows[0].length;
    var shown = rows.length - startRow;
    var cell = Math.max(16, Math.min(30, Math.floor((W - 260) / baseLen) - 6, Math.floor((1044 - 952) / shown) - 6));
    for (var r = startRow; r < rows.length; r++) {
      var row = rows[r];
      var gap = 7;
      var rw = row.length * cell + (row.length - 1) * gap;
      var rx = W / 2 - rw / 2;
      for (var c = 0; c < row.length; c++) {
        var cx = rx + c * (cell + gap) + cell / 2;
        ctx.beginPath(); ctx.arc(cx, py, cell / 2, 0, Math.PI * 2);
        ctx.fillStyle = (r === rows.length - 1) ? C.coral : (r === 0 ? C.pinkSoft : "#F3EFF7");
        ctx.fill();
        ctx.fillStyle = (r === rows.length - 1) ? "#FFFFFF" : C.navy;
        ctx.font = "700 " + Math.round(cell * 0.52) + "px " + FONT_STACK;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(String(row[c]), cx, py + 1);
      }
      py += cell + 6;
    }

    /* 관계 팁 (카드 아래 여백) */
    ctx.fillStyle = C.sub; ctx.font = "500 27px " + FONT_STACK;
    var tips = wrapLines(ctx, tipOf(state.rel, score), W - 200);
    if (tips.length > 2) tips = tips.slice(0, 2);
    var ty = tips.length > 1 ? 1108 : 1126;
    for (var tl = 0; tl < tips.length; tl++) ctx.fillText(tips[tl], W / 2, ty + tl * 38);

    /* 하단 띠 */
    ctx.fillStyle = C.navy; ctx.fillRect(0, H - 118, W, 118);
    ctx.fillStyle = "#CDD4EC"; ctx.font = "500 22px " + FONT_STACK;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    var footSize = fitFont(ctx, t("card.footer"), 640, 22, "500");
    ctx.font = "500 " + footSize + "px " + FONT_STACK;
    ctx.fillText(t("card.footer"), 64, H - 74);
    ctx.fillStyle = C.pink; ctx.font = "600 22px " + FONT_STACK;
    ctx.textAlign = "right";
    ctx.fillText(t("card.url"), W - 64, H - 40);

    /* 저장 */
    var name = "name-match-han-jang.png";
    try {
      cv.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }, "image/png");
    } catch (e) {
      var a2 = document.createElement("a");
      a2.href = cv.toDataURL("image/png"); a2.download = name;
      document.body.appendChild(a2); a2.click(); document.body.removeChild(a2);
    }
    if (window.gtag) { try { window.gtag("event", "namematch_card_save"); } catch (e) {} }
  }

  /* ---------- 공유 링크 복사 ---------- */
  function copyShare() {
    var res = state.result;
    if (!res) return;
    var url = location.origin + location.pathname + (LANG_CODE === "ko" ? "" : ("?lang=" + LANG_CODE)) +
      "#r=" + res.fwd.score + "-" + res.rev.score + "-" + state.rel;
    function done() {
      var ok = $("copy-ok"); ok.hidden = false;
      setTimeout(function () { ok.hidden = true; }, 2200);
      if (window.gtag) { try { window.gtag("event", "namematch_share_copy"); } catch (e) {} }
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = url; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else fallback();
  }

  /* ============================================================
   * 5) 이벤트 & 시작
   * ============================================================ */
  function selectRel(rel) {
    if (RELS.indexOf(rel) === -1) return;
    state.rel = rel;
    var chips = document.querySelectorAll(".rel-chip");
    for (var i = 0; i < chips.length; i++) {
      var on = chips[i].getAttribute("data-rel") === rel;
      chips[i].classList.toggle("is-on", on);
      chips[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (state.view === "result" && state.result) {
      renderResultStatic();
      renderBreakdown();
      writeHash();
    }
  }

  function bind() {
    $("match-form").addEventListener("submit", onSubmit);
    var chips = document.querySelectorAll(".rel-chip");
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener("click", function () {
        selectRel(this.getAttribute("data-rel"));
      });
    }
    var langBtns = document.querySelectorAll("[data-lang-btn]");
    for (var j = 0; j < langBtns.length; j++) {
      langBtns[j].addEventListener("click", function () {
        setLang(this.getAttribute("data-lang-btn"));
      });
    }
    $("btn-back").addEventListener("click", function () {
      clearTimers();
      state.result = null; state.animDone = false;
      clearHash();
      showView("home");
      var a = $("name-a"); if (a) a.focus();
    });
    $("btn-swap").addEventListener("click", swapOrder);
    $("btn-skip-anim").addEventListener("click", function () {
      if (state.result) { revealAll(true); renderPyramidTable(); }
    });
    $("pyramid").addEventListener("click", function () {
      if (state.result && !state.animDone) { revealAll(true); renderPyramidTable(); }
    });
    $("btn-card").addEventListener("click", drawCard);
    $("btn-share").addEventListener("click", copyShare);
    $("btn-shared-go").addEventListener("click", function () {
      clearHash(); state.shared = null;
      showView("home");
      var a = $("name-a"); if (a) a.focus();
    });
    var nameA = $("name-a"), nameB = $("name-b");
    [nameA, nameB].forEach(function (inp) {
      inp.addEventListener("input", function () { if (!$("form-error").hidden) setError(""); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.view === "result") $("btn-back").click();
    });
  }

  function init() {
    LANG_CODE = detectLang();
    applyI18n();
    /* 자동 감지 결과를 주소에 반영 (한국어가 아니면 ?lang=xx) */
    if (LANG_CODE !== "ko") {
      try { history.replaceState(null, "", langUrl(LANG_CODE)); } catch (e) {}
    }
    state.rel = "love";
    renderPreview();
    bind();
    var sh = parseHash();
    if (sh) {
      fillShared(sh);
      showView("shared");
    } else {
      showView("home");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* 테스트용 노출 (계산 함수 검증) */
  window.NM_CORE = {
    parseName: parseName,
    analyzeName: analyzeName,
    computePair: computePair,
    buildPyramid: buildPyramid,
    jamoValue: jamoValue,
    gradeIndex: gradeIndex
  };
})();
