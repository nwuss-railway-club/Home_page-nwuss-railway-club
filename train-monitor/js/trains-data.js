// 車両マスターデータ（1〜30番目：原文ママ）
const TRAINS_MASTER = {
  "none": {
    id: "none",
    company: "",
    name: "走行なし（回送・調整中）",
    img: "",
    desc: "現在この線路を走行している列車はありません。"
  },
  "ir_521": {
    id: "ir_521",
    company: "IRいしかわ鉄道",
    name: "521系",
    imgs: [
      "images/ir_521_1.png",
      "images/ir_521_2.png",
      "images/ir_521_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/ir_521_4plus.png",
    desc: `JR西日本が北陸新幹線延伸した際にポイ捨てした北陸本線の区間を3セク化した路線であるIRいしかわ鉄道の車両
JR西日本から譲り受け、塗装だけIR仕様に変更されている
交直流両対応のため、パンタグラフ周りがごつい`
  },
  "jrf_dd51": {
    id: "jrf_dd51",
    company: "JR貨",
    name: "DD51",
    imgs: [
      "images/jrf_dd51_1.png",
      "images/jrf_dd51_2.png",
      "images/jrf_dd51_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrf_dd51_4plus.png",
    desc: `愛知機関区所属のDD51
実は国鉄ディーゼル機関車の中で二番目の製造数を誇る
最盛期には四国を除く日本全国で使用されていた`
  },
  "jrf_koki106": {
    id: "jrf_koki106",
    company: "JR貨",
    name: "コキ|106形",
    imgs: [
      "images/jrf_koki106_1.png",
      "images/jrf_koki106_2.png",
      "images/jrf_koki106_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrf_koki106_4plus.png",
    desc: `コンテナを積む一般的な貨車であるコキ100形系列の車両
この形式はJRコンテナだけでなく海上コンテナ積載に適応する車両として登場した
1997~2007の20年間で1162両制作されている`
  },
  "jrk_nanatsuboshi": {
    id: "jrk_nanatsuboshi",
    company: "JR九",
    name: "ななつ星 |in /九州",
    imgs: [
      "images/jrk_nanatsuboshi_1.png",
      "images/jrk_nanatsuboshi_2.png",
      "images/jrk_nanatsuboshi_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrk_nanatsuboshi_4plus.png",
    desc: `JR九州の団体専用列車
完全ツアー用の列車であり、「スマートカジュアル」というドレスコードがある
水戸岡鋭治氏がデザインを手掛けている`
  },
  "jrw_225_100": {
    id: "jrw_225_100",
    company: "JR西",
    name: "225系|100番台/IO08",
    imgs: [
      "images/jrw_225_100_1.png",
      "images/jrw_225_100_2.png",
      "images/jrw_225_100_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_225_100_4plus.png",
    desc: `JR西日本東海道線用車両として福井から兵庫までの幅広い地域で運行
東は北陸西は山口まで同じような顔の車両が走っており、とても紛らわしいことになっている`
  },
  "jrw_201_nd606": {
    id: "jrw_201_nd606",
    company: "JR西",
    name: "201系/ND606|（大和路線）",
    imgs: [
      "images/jrw_201_nd606_1.png",
      "images/jrw_201_nd606_2.png",
      "images/jrw_201_nd606_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_201_nd606_4plus.png",
    desc: `JR西日本の奈良支所所属の201系
2025年3月に全ての旅客運用を終了し、同年8月30日に除籍となっている
なおこの編成が201系最後の編成であるため、この編成の除籍とともに201系は形式消滅している`
  },
  "jrw_201_osaka": {
    id: "jrw_201_osaka",
    company: "JR西",
    name: "201系|大阪環状線",
    imgs: [
      "images/jrw_201_osaka_1.png",
      "images/jrw_201_osaka_2.png",
      "images/jrw_201_osaka_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_201_osaka_4plus.png",
    desc: `JR西日本の森ノ宮所属である大阪環状線用の201系
森ノ宮所属の201系は、車体色をオレンジ色からウグイス色にして減車したうえで、奈良支所へ転属となっている
まあるい緑の山手線♪なんて存在しない。`
  },
  "jrw_581": {
    id: "jrw_581",
    company: "JR西",
    name: "581系",
    imgs: [
      "images/jrw_581_1.png",
      "images/jrw_581_2.png",
      "images/jrw_581_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_581_4plus.png",
    desc: `「月光」などで活躍した
昼は座席特急夜は寝台特急というのを世界初で実現し、本格的な寝台特急としても世界初の車両である
青森から鹿児島にいたるまで様々な場所で使用された`
  },
  "jrw_683": {
    id: "jrw_683",
    company: "JR西",
    name: "683系 |サンダーバード",
    imgs: [
      "images/jrw_683_1.png",
      "images/jrw_683_2.png",
      "images/jrw_683_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_683_4plus.png",
    desc: `JR西日本の特急車両
「サンダーバード」などで活躍している
国鉄型の485系を置き換えるために登場した681系の増備車である
大人に変わったら日本海にあいたくなる。`
  },
  "jrw_500": {
    id: "jrw_500",
    company: "JR西",
    name: "500系|新幹線",
    imgs: [
      "images/jrw_500_1.png",
      "images/jrw_500_2.png",
      "images/jrw_500_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_500_4plus.png",
    desc: `ギネスブックにも載った最速の車両
JR東海ではなく、JR西日本が計画した新幹線
もともと16両編成だったが減車され、今は8両編成として運用されている
もうすぐ完全引退予定である`
  },
  "jrw_100": {
    id: "jrw_100",
    company: "JR西",
    name: "100系|新幹線",
    imgs: [
      "images/jrw_100_1.png",
      "images/jrw_100_2.png",
      "images/jrw_100_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_100_4plus.png",
    desc: `この車両は3000番台「グランドひかり」である
二階建て車両と食堂車が特徴的
国鉄にとって初の新幹線フルモデルチェンジであるため「ニュー新幹線」という愛称が存在する`
  },
  "jrw_bluetrain": {
    id: "jrw_bluetrain",
    company: "JR西",
    name: "ブルー|トレイン",
    imgs: [
      "images/jrw_bluetrain_1.png",
      "images/jrw_bluetrain_2.png",
      "images/jrw_bluetrain_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_bluetrain_4plus.png",
    desc: `寝台特急として有名なあの"ブルトレ"
列車としての愛称ではなく、20系客車などを使用した客車列車の包括的な総称である
「あかつき」「彗星」「さくら」「日本海」「富士」「はやぶさ」「北斗星」など、様々なものがある`
  },
  "jrw_twilight": {
    id: "jrw_twilight",
    company: "JR西",
    name: "トワイライト|エクスプレス",
    imgs: [
      "images/jrw_twilight_1.png",
      "images/jrw_twilight_2.png",
      "images/jrw_twilight_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_twilight_4plus.png",
    desc: `"臨時"寝台特急列車
大阪-札幌間を約22~23時間で結んでいた
基本的にはEF81形機関車の専用機が引いていた
「みなさまの夢をのせまして、トワイライトエクスプレス号、大阪（札幌）駅を発車しました。」`
  },
  "jrw_221": {
    id: "jrw_221",
    company: "JR西",
    name: "221系",
    imgs: [
      "images/jrw_221_1.png",
      "images/jrw_221_2.png",
      "images/jrw_221_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_221_4plus.png",
    desc: `JR西日本の主力車両
登場からすでに30年ほど経過しているうえ磁界添加励磁制御であるが、廃車の目途は立っていない
実は「アメニティライナー」といった愛称が存在する`
  },
  "jrw_mizukaze": {
    id: "jrw_mizukaze",
    company: "JR西",
    name: "TWILIGHT/ EXPRESS| 瑞風",
    imgs: [
      "images/jrw_mizukaze_1.png",
      "images/jrw_mizukaze_2.png",
      "images/jrw_mizukaze_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_mizukaze_4plus.png",
    desc: `トワイライトエクスプレスのコンセプト後継として登場
ラウンジカーが存在しており、唯一「キラ86」という形式を見ることが出来る`
  },
  "jrw_223_2000": {
    id: "jrw_223_2000",
    company: "JR西",
    name: "223系|2000番台",
    imgs: [
      "images/jrw_223_2000_1.png",
      "images/jrw_223_2000_2.png",
      "images/jrw_223_2000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jrw_223_2000_4plus.png",
    desc: `以前から走っていた新快速列車をじゃんじゃか格下げさせるために1999年から登場
合計648両が製造され、現在も当番台は全編成運行している`
  },
  "jre_e235_0": {
    id: "jre_e235_0",
    company: "JR東",
    name: "E235系|0番台/トウ03F",
    imgs: [
      "images/jre_e235_0_1.png",
      "images/jre_e235_0_2.png",
      "images/jre_e235_0_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jre_e235_0_4plus.png",
    desc: `JR東日本山手線で運行している
最新型車両前面部のまるで電子レンジのような四角く平らな形状が特徴
10号車には以前運行していたE231系が組み込まれており窓の形状や屋根の高さなどが異なる`
  },
  "jre_e233_3000": {
    id: "jre_e233_3000",
    company: "JR東",
    name: "E233系|3000番台/E16F",
    imgs: [
      "images/jre_e233_3000_1.png",
      "images/jre_e233_3000_2.png",
      "images/jre_e233_3000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jre_e233_3000_4plus.png",
    desc: `JR東日本の東海道・高崎・宇都宮線等、北は群馬・栃木、南は静岡へ幅広い地域で運行している
間にグリーン車であるサロが組み込まれていることが特徴
グリーン車に座らなくともボックス型シートがあり、空気清浄機もついているので快適に移動できる`
  },
  "jre_e231_1000": {
    id: "jre_e231_1000",
    company: "JR東",
    name: "E231系",
    imgs: [
      "images/jre_e231_1000_1.png",
      "images/jre_e231_1000_2.png",
      "images/jre_e231_1000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jre_e231_1000_4plus.png",
    desc: `JR東日本の東海道・高崎・宇都宮線等、北は群馬・栃木、南は静岡へ幅広い地域で運行している
間にサロ（グリーン車）が組み込まれていることが特徴
グリーン車に座らなくともボックス型シートがあるので快適に移動できる`
  },
  "jre_e353": {
    id: "jre_e353",
    company: "JR東",
    name: "E353系",
    imgs: [
      "images/jre_e353_1.png",
      "images/jre_e353_2.png",
      "images/jre_e353_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jre_e353_4plus.png",
    desc: `JR東日本の特急車両
「あずさ」「かいじ」などで活躍している
先代のE257系を置き換えるために登場した
約1.5度車体を傾斜できる空気ばね式の車体傾斜機構がついている`
  },
  "jre_201_chuo": {
    id: "jre_201_chuo",
    company: "JR東",
    name: "201系 |中央線",
    imgs: [
      "images/jre_201_chuo_1.png",
      "images/jre_201_chuo_2.png",
      "images/jre_201_chuo_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jre_201_chuo_4plus.png",
    desc: `JR東日本の豊田電車区または武蔵小金井電車区所属の201系
4+6の分割編成である
「中央特快」として活躍した`
  },
  "jre_e5": {
    id: "jre_e5",
    company: "JR東",
    name: "E5系",
    imgs: [
      "images/jre_e5_1.png",
      "images/jre_e5_2.png",
      "images/jre_e5_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jre_e5_4plus.png",
    desc: `東北新幹線の車両。なぜかみんな知っている
グリーン車より上の位の車「グランクラス」を連結し、盛岡以南では最高時速320kmで走行
「はやて」「やまびこ」「なすの」等で運用されている`
  },
  "other_taki": {
    id: "other_taki",
    company: "その他",
    name: "タキ",
    imgs: [
      "images/other_taki_1.png",
      "images/other_taki_2.png",
      "images/other_taki_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/other_taki_4plus.png",
    desc: `私有貨車
液体を運ぶことが出来るタンク車である`
  },
  "keikyu_230": {
    id: "keikyu_230",
    company: "京急",
    name: "230形",
    imgs: [
      "images/keikyu_230_1.png",
      "images/keikyu_230_2.png",
      "images/keikyu_230_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/keikyu_230_4plus.png",
    desc: `京急の前身である湘南電気鉄道が制作したデ1形,デ26形、京浜電気鉄道が制作したデ71形,デ83形,デ101形が統合されてできた形式である
戦前関東私鉄の一時代を築いた名車である`
  },
  "kintetsu_8600": {
    id: "kintetsu_8600",
    company: "近鉄",
    name: "8600系|X69",
    imgs: [
      "images/kintetsu_8600_1.png",
      "images/kintetsu_8600_2.png",
      "images/kintetsu_8600_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_8600_4plus.png",
    desc: `近鉄京都線奈良線の主力車両
8600系は8A系の増備によりかなり数を減らしている
X69は8600系唯一の6両固定編成である
"69"という数字は8000系で6両固定編成であったL69から受け継いだ形となっている`
  },
  "kintetsu_9020": {
    id: "kintetsu_9020",
    company: "近鉄",
    name: "9020系",
    imgs: [
      "images/kintetsu_9020_1.png",
      "images/kintetsu_9020_2.png",
      "images/kintetsu_9020_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_9020_4plus.png",
    desc: `近鉄京都線奈良線の主力車両
「シリーズ21」というこのタイプの車両の総称が存在する
これは21世紀の21であり、その名の通り2000年代製造の形式である
この形式は全編成2両である`
  },
  "kintetsu_1026": {
    id: "kintetsu_1026",
    company: "近鉄",
    name: "1026系VH27 |ならしか/トレイン",
    imgs: [
      "images/kintetsu_1026_1.png",
      "images/kintetsu_1026_2.png",
      "images/kintetsu_1026_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_1026_4plus.png",
    desc: `近鉄京都線奈良線の主力車両
奈良のシカや観光地などをイメージしたラッピングが施されている
また、車外だけでなく車内もコンセプト通りの装飾がなされている
この形式の1026系は一編成(VL35)を除き6両固定である`
  },
  "kintetsu_50000": {
    id: "kintetsu_50000",
    company: "近鉄",
    name: "50000系/SV01| しまかぜ",
    imgs: [
      "images/kintetsu_50000_1.png",
      "images/kintetsu_50000_2.png",
      "images/kintetsu_50000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_50000_4plus.png",
    desc: `近鉄の観光列車
デビューは2013年であり、2014年にはブルーリボン賞を受賞している
全車デラックスシートを装備しており、普通車は存在しない
ハイデッカー・ダブルデッカー車が特徴的である
車内には売店やカフェがあり、車内でしっかりとした食事が可能である`
  },
  "kintetsu_9820": {
    id: "kintetsu_9820",
    company: "近鉄",
    name: "9820系",
    imgs: [
      "images/kintetsu_9820_1.png",
      "images/kintetsu_9820_2.png",
      "images/kintetsu_9820_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_9820_4plus.png",
    desc: `近鉄京都線奈良線の主力車両
「シリーズ21」というこのタイプの車両の総称が存在する
これは21世紀の21であり、その名の通り2000年代製造の形式である
この形式は全編成6両固定である`
  },
  "kintetsu_5200": {
    id: "kintetsu_5200",
    company: "近鉄",
    name: "5200系",
    imgs: [
      "images/kintetsu_5200_1.png",
      "images/kintetsu_5200_2.png",
      "images/kintetsu_5200_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_5200_4plus.png",
    desc: `近鉄名古屋線大阪線の急行用車両
近鉄では現在唯一となる転換クロスシートを備えた形式であり長距離急行＆団体用として1988年に登場した
同年のグッドデザイン賞を受賞している`
  },
  "kintetsu_2250": {
    id: "kintetsu_2250",
    company: "近鉄",
    name: "2250系",
    imgs: [
      "images/kintetsu_2250_1.png",
      "images/kintetsu_2250_2.png",
      "images/kintetsu_2250_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_2250_4plus.png",
    desc: `近鉄大阪線の特急用車両
近鉄特急のパイオニアである
新ビスタカーやエースカーの登場により急行用に格下げされた
その後一般車快適化の波に飲まれ、2610系に置き換えられる形で消滅した`
  },
  "kintetsu_21000": {
    id: "kintetsu_21000",
    company: "近鉄",
    name: "21000系 |アーバンライナー/plus",
    imgs: [
      "images/kintetsu_21000_1.png",
      "images/kintetsu_21000_2.png",
      "images/kintetsu_21000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/kintetsu_21000_4plus.png",
    desc: `近鉄の名阪間主力特急車両
大阪と名古屋を2時間強で走破する
ノンストップ特急だった時代は運転士の交代を短絡線の走行中に済ましていた
なお、現在は名張駅や津駅で交代してる
両車中間運転台である増結用編成がある`
  },
  "jnr_old_coach": {
    id: "jnr_old_coach",
    company: "国鉄",
    name: "旧型|客車",
    imgs: [
      "images/jnr_old_coach_1.png",
      "images/jnr_old_coach_2.png",
      "images/jnr_old_coach_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_old_coach_4plus.png",
    desc: `10系客車以前に制作された客車の便宜的な総称
最小単位が編成である新型客車の20系客車と異なり、旧型客車は最小単位が一両である
そのため混結し放題であり、様々な組成を見ることが出来る`
  },
  "jnr_117": {
    id: "jnr_117",
    company: "国鉄",
    name: "117系",
    imgs: [
      "images/jnr_117_1.png",
      "images/jnr_117_2.png",
      "images/jnr_117_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_117_4plus.png",
    desc: `JR西日本の新快速用車両
並行する特急より速かったという伝説が存在する
ラッシュ時に対応できない先代の新快速用車両を置き換えるために登場した
221系や223系の登場により転属・廃車となった
この車両の一部を種車とした115系3500番台がまだ現存している`
  },
  "jnr_kokifu10000": {
    id: "jnr_kokifu10000",
    company: "国鉄",
    name: "コキフ|10000形",
    imgs: [
      "images/jnr_kokifu10000_1.png",
      "images/jnr_kokifu10000_2.png",
      "images/jnr_kokifu10000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_kokifu10000_4plus.png",
    desc: `高速運転である100km/h運転に対応したコキのうち、車掌室のついているもの
コキ100系などの汎用性・高速性に優れた貨車に置き換えられた`
  },
  "jnr_ef81": {
    id: "jnr_ef81",
    company: "国鉄",
    name: "EF81",
    imgs: [
      "images/jnr_ef81_1.png",
      "images/jnr_ef81_2.png",
      "images/jnr_ef81_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_ef81_4plus.png",
    desc: `2025年までに全車運用離脱済み
交直流両対応機関車である`
  },
  "jnr_ef58": {
    id: "jnr_ef58",
    company: "国鉄",
    name: "EF58",
    imgs: [
      "images/jnr_ef58_1.png",
      "images/jnr_ef58_2.png",
      "images/jnr_ef58_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_ef58_4plus.png",
    desc: `実は運輸省の時代からの車両
JRに継承された車両がいくつか存在している
上記の例として、お召仕様の61号機がある
(現在さいたま市にある鉄道博物館に静態保存されている)`
  },
  "jnr_shiki1000": {
    id: "jnr_shiki1000",
    company: "国鉄",
    name: "シキ|1000形",
    imgs: [
      "images/jnr_shiki1000_1.png",
      "images/jnr_shiki1000_2.png",
      "images/jnr_shiki1000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_shiki1000_4plus.png",
    desc: `もともと日本通運の私有貨車として運用されていたが、国鉄民営化のときにJRの直接管理に変更された
変圧器などの特定大形貨物の輸送に使用される`
  },
  "jnr_so80_chiki7000": {
    id: "jnr_so80_chiki7000",
    company: "国鉄",
    name: "ソ80形|+チキ/7000形",
    imgs: [
      "images/jnr_so80_chiki7000_1.png",
      "images/jnr_so80_chiki7000_2.png",
      "images/jnr_so80_chiki7000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_so80_chiki7000_4plus.png",
    desc: `操重車の名前の通り、クレーンがついている
主に事故車救援用や重量物荷役用として使用されていた
なおクレーン部が長いため、伴車にチキ7000形をつけている`
  },
  "jnr_50_coach": {
    id: "jnr_50_coach",
    company: "国鉄",
    name: "50系|客車",
    imgs: [
      "images/jnr_50_coach_1.png",
      "images/jnr_50_coach_2.png",
      "images/jnr_50_coach_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_50_coach_4plus.png",
    desc: `安全面・運用効率面など様々な課題が出てきていた客車を置き換えるために登場した
動力近代化計画で予定される電車への置き換えと、今すぐにでも置き換えなければならないほど劣化が進んだ客車との間のツナギとして使われた
その影響かかなり短命な車両である`
  },
  "jnr_103_joban": {
    id: "jnr_103_joban",
    company: "国鉄",
    name: "103系 |常磐線",
    imgs: [
      "images/jnr_103_joban_1.png",
      "images/jnr_103_joban_2.png",
      "images/jnr_103_joban_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/jnr_103_joban_4plus.png",
    desc: `JR東日本の松戸電車区所属の103系
1960年代後半、常磐線の遅延が常態化したため導入された新性能車である
常磐線の103系はエメラルドグリーンをまとっている`
  },
  "hankyu_9300": {
    id: "hankyu_9300",
    company: "阪急",
    name: "9300系",
    imgs: [
      "images/hankyu_9300_1.png",
      "images/hankyu_9300_2.png",
      "images/hankyu_9300_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/hankyu_9300_4plus.png",
    desc: `阪急京都線特急用車としてデビュー
現在一部の編成はロングシート改造を行い普通列車として運用に入ることもある`
  },
  "seibu_new101": {
    id: "seibu_new101",
    company: "西武",
    name: "新101系",
    imgs: [
      "images/seibu_new101_1.png",
      "images/seibu_new101_2.png",
      "images/seibu_new101_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/seibu_new101_4plus.png",
    desc: `西武秩父線の開業に合わせて登場した大出力モーターに抑速ブレーキを兼ね備えた車両
現在は秩父線での運用を後継車に譲り、西武線各地の支線で運行されている
前面窓の周りの黒い塗装が特徴`
  },
  "metro_16000": {
    id: "metro_16000",
    company: "東京メトロ",
    name: "16000系|5次車/16129F",
    imgs: [
      "images/metro_16000_1.png",
      "images/metro_16000_2.png",
      "images/metro_16000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/metro_16000_4plus.png",
    desc: `東京メトロ千代田線と、直通先のJR常磐線各駅停車・小田急線で運行している
1次車から5次車までありそれぞれ性能などが異なる`
  },
  "metro_18000": {
    id: "metro_18000",
    company: "東京メトロ",
    name: "18000系|18102F",
    imgs: [
      "images/metro_18000_1.png",
      "images/metro_18000_2.png",
      "images/metro_18000_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/metro_18000_4plus.png",
    desc: `東京メトロ半蔵門線の最新型車両として現在も製造が続いている
従来の半蔵門線用車両に比べて紫色が蛍光色っぽくなっているのが特徴である`
  },
  "tobu_50050": {
    id: "tobu_50050",
    company: "東武",
    name: "50050系|50064F",
    imgs: [
      "images/tobu_50050_1.png",
      "images/tobu_50050_2.png",
      "images/tobu_50050_3.png"
    ],
    imgNames: ["名前１", "名前２", "名前３"],
    img4Plus: "images/tobu_50050_4plus.png",
    desc: `東武スカイツリーラインから東京メトロ半蔵門線及び東急田園都市線への直通車両として製造された
埼玉県から神奈川県にかけて1都2県におよぶ直通運転を実施している`
  }
};
