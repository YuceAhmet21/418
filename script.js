const svg = document.getElementById("turkeySvg");
const mapGroup = document.getElementById("mapGroup");
const provinceLayer = document.getElementById("provinceLayer");
const selectedCityLayer = document.getElementById("selectedCityLayer");
const turkeyClimateClip = document.getElementById("turkeyClimateClip");
const cityInfoCard = document.getElementById("cityInfoCard");
const cityInfoTitle = document.getElementById("cityInfoTitle");
const cityInfoSubtitle = document.getElementById("cityInfoSubtitle");
const cityInfoFeatures = document.getElementById("cityInfoFeatures");
const cityInfoBlockTitle = document.querySelector(".cityInfoBlock strong");

let mapState = {
  scale: 1.16,
  tx: 0,
  ty: 10
};

let selectedProvince = null;
let geoBounds = null;
let provinceFeaturesCache = [];
let activeTopic = "İklim";

let pointerState = {
  isDragging: false,
  lastX: 0,
  lastY: 0,
  touches: new Map(),
  lastTouchDistance: null,
  lastTouchCenter: null
};

let cityCardSlide = 0;
let activeCityName = "İstanbul";
let cityCardSwipe = {
  startX: 0,
  startY: 0,
  active: false
};

// 27.0: Tarım Bölge Atlası - ilk adım Marmara.
let activeAgricultureRegion = "Marmara";
let regionAtlasEl = null;

// 32.0: Tarım Marmara atlası kendi içinde sürükleme + pinch zoom destekler.
let regionAtlasSvgEl = null;
let regionAtlasContentEl = null;
let regionAtlasState = { scale: 1.7, tx: -350, ty: -185 };
let regionAtlasPointerState = {
  isDragging: false,
  lastX: 0,
  lastY: 0,
  touches: new Map(),
  lastTouchDistance: null,
  lastTouchCenter: null
};

const agricultureRegions = {
  "Marmara": ["İstanbul", "Edirne", "Kırklareli", "Tekirdağ", "Çanakkale", "Balıkesir", "Bursa", "Bilecik", "Kocaeli", "Sakarya", "Yalova"],
  "Ege": ["İzmir", "Aydın", "Manisa", "Muğla", "Denizli", "Uşak", "Kütahya", "Afyonkarahisar"],
  "Akdeniz": ["Antalya","Mersin","Adana","Hatay","Osmaniye","Kahramanmaraş","Isparta","Burdur"], "İç Anadolu": ["Ankara","Konya","Eskişehir","Kayseri","Sivas","Yozgat","Kırıkkale","Kırşehir","Aksaray","Niğde","Nevşehir","Çankırı","Karaman"], "Karadeniz": ["Düzce", "Zonguldak", "Bartın", "Karabük", "Kastamonu", "Sinop", "Samsun", "Ordu", "Giresun", "Trabzon", "Rize", "Artvin", "Bolu", "Amasya", "Tokat", "Çorum", "Gümüşhane", "Bayburt"], "Doğu Anadolu": ["Erzurum","Erzincan","Kars","Ardahan","Ağrı","Iğdır","Van","Bitlis","Muş","Bingöl","Elazığ","Malatya","Tunceli","Hakkari"], "Güneydoğu": ["Gaziantep","Şanlıurfa","Diyarbakır","Mardin","Batman","Siirt","Şırnak","Kilis","Adıyaman"]
};

const marmaraAgricultureProducts = {
  "İstanbul": ["🥬", "🌻"], "Edirne": ["🌾", "🌻", "🍚"], "Kırklareli": ["🌻", "🍇", "🌾"],
  "Tekirdağ": ["🌻", "🍇", "🌾"], "Çanakkale": ["🫒", "🍅", "🌾"], "Balıkesir": ["🫒", "🌻", "🌾"],
  "Bursa": ["🍑", "🫒", "🥬"], "Bilecik": ["🍑", "🌾"], "Kocaeli": ["🥬", "🌽"],
  "Sakarya": ["🌽", "🥬"], "Yalova": ["🥬", "🍑"]
};


const marmaraAgricultureInfo = {
  "İstanbul": { products: ["🥬 Sebzecilik yapılır.", "🌻 Ayçiçeği yetişir.", "🌾 Buğday yetişir."], zone: "kuzey" },
  "Edirne": { products: ["🌾 Buğday yetişir.", "🌻 Ayçiçeği yetişir.", "🍚 Çeltik yetişir."], zone: "trakya" },
  "Kırklareli": { products: ["🌻 Ayçiçeği yetişir.", "🍇 Üzüm yetişir.", "🌾 Buğday yetişir."], zone: "trakya" },
  "Tekirdağ": { products: ["🌻 Ayçiçeği yetişir.", "🍇 Üzüm yetişir.", "🌾 Buğday yetişir."], zone: "trakya" },
  "Çanakkale": { products: ["🫒 Zeytin yetişir.", "🍅 Domates yetişir.", "🌾 Buğday yetişir."], zone: "guney" },
  "Balıkesir": { products: ["🫒 Zeytin yetişir.", "🌻 Ayçiçeği yetişir.", "🌾 Buğday yetişir."], zone: "guney" },
  "Bursa": { products: ["🍑 Şeftali yetişir.", "🫒 Zeytin yetişir.", "🥬 Sebzecilik yapılır."], zone: "guney" },
  "Bilecik": { products: ["🍑 Meyvecilik yapılır.", "🌾 Buğday yetişir."], zone: "gecis" },
  "Kocaeli": { products: ["🥬 Sebzecilik yapılır.", "🌽 Mısır yetişir."], zone: "kuzey" },
  "Sakarya": { products: ["🌽 Mısır yetişir.", "🥬 Sebzecilik yapılır."], zone: "kuzey" },
  "Yalova": { products: ["🥬 Sebzecilik yapılır.", "🍑 Meyvecilik yapılır."], zone: "guney" }
};

const marmaraRegionalAgricultureText = {
  trakya: [
    "Trakya’da buğday, ayçiçeği ve çeltik tarımı öne çıkar.",
    "Ergene Havzası ve Meriç çevresi tarımsal üretimi destekler.",
    "KPSS’de Trakya için ayçiçeği ve çeltik özellikle akılda tutulur."
  ],
  guney: [
    "Güney Marmara’da zeytin, sebzecilik ve meyvecilik gelişmiştir.",
    "Bursa, Balıkesir, Çanakkale ve Yalova çevresinde ürün çeşitliliği fazladır.",
    "Denizellik ve geçiş iklimi tarımsal çeşitliliği artırır."
  ],
  kuzey: [
    "Kuzey Marmara’da sebzecilik, mısır ve ayçiçeği tarımı öne çıkar.",
    "İstanbul, Kocaeli ve Sakarya çevresinde sanayiye rağmen tarımsal üretim sürer.",
    "Karadeniz etkisi nemliliği artırarak sebze ve mısır üretimini destekler."
  ],
  gecis: [
    "Marmara’nın iç kesimlerinde tahıl tarımı ve meyvecilik görülür.",
    "Geçiş iklimi sayesinde kıyı ve iç kesim ürünleri birlikte yetişebilir.",
    "Bilecik çevresi Marmara ile İç Anadolu arasında tarımsal geçiş alanıdır."
  ],
  genel: [
    "Marmara Bölgesi’nde ayçiçeği, buğday, çeltik, zeytin, üzüm, sebze ve meyvecilik öne çıkar.",
    "Trakya’da ayçiçeği, buğday ve çeltik; Güney Marmara’da zeytin, sebze ve meyvecilik önemlidir.",
    "Bölgenin geçiş iklimi ürün çeşitliliğini artırır."
  ]
};


const icAnadoluAgricultureProducts = {
"Ankara":["🌾","🌻"],"Konya":["🌾","🍬","🌻"],"Eskişehir":["🌾","🍬"],"Kayseri":["🌾","🌻"],
"Sivas":["🌾"],"Yozgat":["🌾","🌻"],"Kırıkkale":["🌾"],"Kırşehir":["🌾","🌻"],
"Aksaray":["🌾","🍬"],"Niğde":["🥔","🍎"],"Nevşehir":["🍇","🥔"],"Çankırı":["🌾"],"Karaman":["🌾","🍎"]
};


const doguAnadoluAgricultureProducts = {
  "Erzurum":["🌾","🐄"],"Erzincan":["🌾","🍇"],"Kars":["🌾","🧀"],"Ardahan":["🐄","🌾"],
  "Ağrı":["🌾","🐄"],"Iğdır":["🍑","🍎"],"Van":["🌾","🐄"],"Bitlis":["🌾","🍇"],
  "Muş":["🌾","🐄"],"Bingöl":["🐄","🌾"],"Elazığ":["🍇","🌾"],"Malatya":["🍑","🍇"],
  "Tunceli":["🐄","🍇"],"Hakkari":["🐄","🌾"]
};

const akdenizAgricultureProducts = {
  "Antalya":["🍊","🍌","🥬"], "Mersin":["🍊","🍌","☁️"], "Adana":["☁️","🌽","🍊"],
  "Hatay":["☁️","🍊","🫒"], "Osmaniye":["🌽","🫒","🍊"], "Kahramanmaraş":["🌶️","🌾","🍇"],
  "Isparta":["🌹","🍎","🌾"], "Burdur":["🌹","🌾","🍎"]
};

const icAnadoluAgricultureInfo = {
  "Ankara": { products:["🌾 Buğday ve arpa yetişir.","🌻 Ayçiçeği yetişir."], zone:"kuzeybati" },
  "Konya": { products:["🌾 Buğday yetişir.","🍬 Şeker pancarı yetişir.","🌻 Ayçiçeği yetişir."], zone:"konya" },
  "Eskişehir": { products:["🌾 Tahıl yetişir.","🍬 Şeker pancarı yetişir."], zone:"kuzeybati" },
  "Kayseri": { products:["🌾 Tahıl yetişir.","🌻 Ayçiçeği yetişir."], zone:"dogu" },
  "Sivas": { products:["🌾 Tahıl yetişir.","🐄 Büyükbaş hayvancılık yapılır."], zone:"dogu" },
  "Yozgat": { products:["🌾 Tahıl yetişir.","🌻 Ayçiçeği yetişir."], zone:"dogu" },
  "Kırıkkale": { products:["🌾 Buğday ve arpa yetişir."], zone:"kuzeybati" },
  "Kırşehir": { products:["🌾 Tahıl yetişir.","🌻 Ayçiçeği yetişir."], zone:"orta" },
  "Aksaray": { products:["🌾 Tahıl yetişir.","🍬 Şeker pancarı yetişir."], zone:"konya" },
  "Niğde": { products:["🥔 Patates yetişir.","🍎 Elma yetişir."], zone:"guney" },
  "Nevşehir": { products:["🍇 Üzüm yetişir.","🥔 Patates yetişir."], zone:"orta" },
  "Çankırı": { products:["🌾 Tahıl yetişir."], zone:"kuzeybati" },
  "Karaman": { products:["🌾 Tahıl yetişir.","🍎 Elma yetişir."], zone:"guney" }
};

const icAnadoluRegionalAgricultureText = {
  kuzeybati:["İç Anadolu'nun kuzeybatısında tahıl ve şeker pancarı öne çıkar.","Karasal iklim nedeniyle kuraklığa dayanıklı ürünler yaygındır.","KPSS'de Ankara, Eskişehir ve Kırıkkale için tahıl tarımı akılda tutulur."],
  konya:["Konya Ovası çevresinde buğday, arpa, şeker pancarı ve ayçiçeği öne çıkar.","Sulama imkânı olan alanlarda ürün çeşitliliği artar.","KPSS'de Konya tahıl ambarı ve şeker pancarıyla ayırt edilir."],
  orta:["Orta İç Anadolu'da tahıl, ayçiçeği, patates ve bağcılık görülür.","Karasal iklim ve bozkır koşulları tarımı sınırlar.","Nevşehir bağcılık ve patates; Kırşehir tahıl-ayçiçeği ile hatırlanır."],
  guney:["Güney İç Anadolu'da tahıl, patates, elma ve şeker pancarı görülür.","Niğde patates ve elma; Karaman tahıl ve elma ile öne çıkar.","Yükselti ve karasallık ürün desenini belirler."],
  dogu:["Doğu İç Anadolu'da tahıl tarımı ve hayvancılık öne çıkar.","Sivas, Kayseri ve Yozgat çevresinde karasal şartlar belirgindir.","KPSS'de bu kesimde tahıl ve bozkır-hayvancılık ilişkisi önemlidir."],
  genel:["İç Anadolu Bölgesi'nde buğday, arpa, şeker pancarı, ayçiçeği, patates ve elma öne çıkar.","Kuraklık ve karasal iklim nedeniyle tahıl tarımı yaygındır.","Sulama yapılan alanlarda şeker pancarı, patates ve ayçiçeği üretimi artar."]
};

const doguAnadoluAgricultureInfo = {
  "Erzurum": { products:["🌾 Tahıl yetişir.","🐄 Büyükbaş hayvancılık yapılır."], zone:"yuksek" },
  "Erzincan": { products:["🌾 Tahıl yetişir.","🍇 Üzüm yetişir."], zone:"vadi" },
  "Kars": { products:["🌾 Tahıl yetişir.","🧀 Büyükbaş hayvancılık ve süt ürünleri öne çıkar."], zone:"yuksek" },
  "Ardahan": { products:["🐄 Büyükbaş hayvancılık yapılır.","🌾 Tahıl yetişir."], zone:"yuksek" },
  "Ağrı": { products:["🌾 Tahıl yetişir.","🐄 Hayvancılık yapılır."], zone:"yuksek" },
  "Iğdır": { products:["🍑 Meyvecilik yapılır.","🍎 Elma yetişir."], zone:"mikro" },
  "Van": { products:["🌾 Tahıl yetişir.","🐄 Hayvancılık yapılır."], zone:"gol" },
  "Bitlis": { products:["🌾 Tahıl yetişir.","🍇 Üzüm yetişir."], zone:"gol" },
  "Muş": { products:["🌾 Tahıl yetişir.","🐄 Hayvancılık yapılır."], zone:"yuksek" },
  "Bingöl": { products:["🐄 Hayvancılık yapılır.","🌾 Tahıl yetişir."], zone:"yuksek" },
  "Elazığ": { products:["🍇 Üzüm yetişir.","🌾 Tahıl yetişir."], zone:"vadi" },
  "Malatya": { products:["🍑 Kayısı yetişir.","🍇 Üzüm yetişir."], zone:"vadi" },
  "Tunceli": { products:["🐄 Hayvancılık yapılır.","🍇 Üzüm yetişir."], zone:"vadi" },
  "Hakkari": { products:["🐄 Hayvancılık yapılır.","🌾 Sınırlı tahıl tarımı yapılır."], zone:"yuksek" }
};

const doguAnadoluRegionalAgricultureText = {
  yuksek:["Yüksek platolarda kısa yaz dönemi nedeniyle tahıl ve hayvancılık öne çıkar.","Çayır alanları büyükbaş hayvancılığı destekler.","KPSS'de Erzurum-Kars-Ardahan hattı büyükbaş hayvancılıkla ayırt edilir."],
  vadi:["Doğu Anadolu'nun vadi ve alçak ovalarında meyvecilik ve bağcılık gelişir.","Malatya kayısı; Elazığ-Erzincan üzümle öne çıkar.","Yer şekilleri ve mikroklima tarımsal çeşitliliği artırır."],
  mikro:["Iğdır çevresi Doğu Anadolu'da mikroklima özelliği gösterir.","Çevresine göre daha ılıman koşullar meyveciliği destekler.","KPSS'de Iğdır pamuk ve meyvecilik yapılabilmesiyle ayırt edilir."],
  gol:["Van Gölü çevresinde iklim kısmen yumuşar, tahıl ve hayvancılık görülür.","Bitlis ve Van çevresinde tarım vadilerde yoğunlaşır.","Yükselti tarımı sınırlandırır, hayvancılığı öne çıkarır."],
  genel:["Doğu Anadolu Bölgesi'nde tahıl tarımı, büyükbaş hayvancılık, kayısı, üzüm ve sınırlı meyvecilik öne çıkar.","Yükselti ve sert karasal iklim tarımı sınırlandırır.","Malatya kayısı, Iğdır mikroklima, Erzurum-Kars büyükbaş hayvancılıkla KPSS'de öne çıkar."]
};

const akdenizAgricultureInfo = {
  "Antalya": { products:["🍊 Turunçgil yetişir.","🍌 Muz yetişir.","🥬 Seracılık yapılır."], zone:"kiyi" },
  "Mersin": { products:["🍊 Turunçgil yetişir.","🍌 Muz yetişir.","☁️ Pamuk yetişir."], zone:"kiyi" },
  "Adana": { products:["☁️ Pamuk yetişir.","🌽 Mısır yetişir.","🍊 Turunçgil yetişir."], zone:"cukurova" },
  "Hatay": { products:["☁️ Pamuk yetişir.","🍊 Turunçgil yetişir.","🫒 Zeytin yetişir."], zone:"cukurova" },
  "Osmaniye": { products:["🌽 Mısır yetişir.","🫒 Zeytin yetişir.","🍊 Turunçgil yetişir."], zone:"cukurova" },
  "Kahramanmaraş": { products:["🌶️ Biber yetişir.","🌾 Tahıl yetişir.","🍇 Üzüm yetişir."], zone:"ic" },
  "Isparta": { products:["🌹 Gül yetişir.","🍎 Elma yetişir.","🌾 Tahıl yetişir."], zone:"gol" },
  "Burdur": { products:["🌹 Gül yetişir.","🌾 Tahıl yetişir.","🍎 Elma yetişir."], zone:"gol" }
};

const akdenizRegionalAgricultureText = {
  kiyi:["Akdeniz kıyılarında turunçgil, muz ve seracılık öne çıkar.","Yıl boyu sıcaklık tarım çeşitliliğini artırır.","KPSS'de Antalya ve Mersin muz-seracılık ile bilinir."],
  cukurova:["Çukurova Türkiye'nin en verimli tarım ovalarındandır.","Pamuk, mısır ve turunçgil üretimi öne çıkar.","Adana, Hatay ve Osmaniye çevresi tarımsal üretimde güçlüdür."],
  gol:["Göller Yöresi'nde gül, elma ve tahıl yetiştirilir.","Karasallık kıyıya göre daha fazladır.","Isparta gül üretimiyle KPSS'de öne çıkar."],
  ic:["Akdeniz'in iç kesimlerinde tahıl, üzüm ve biber yetiştirilir.","Karasal iklim etkisi kıyıya göre daha belirgindir.","Kahramanmaraş biberiyle bilinir."],
  genel:["Akdeniz Bölgesi'nde turunçgil, muz, pamuk, mısır, gül, zeytin ve seracılık öne çıkar.","Kıyı ve iç kesimler arasında ürün farklılığı görülür.","Çukurova pamuk-mısır-turunçgil; Antalya-Mersin muz-seracılık; Isparta gül ile ayırt edilir."]
};

const marmaraLabelOffsets = {
  "İstanbul": [0, -26], "Kocaeli": [28, -10], "Sakarya": [44, 14], "Yalova": [-16, 36],
  "Bursa": [8, 20], "Bilecik": [46, 34], "Tekirdağ": [-16, -14], "Edirne": [-16, -8],
  "Kırklareli": [8, -24], "Çanakkale": [-20, 22], "Balıkesir": [-8, 20]
};

// 35.0: Ege Bölgesi tarım atlası ve KPSS uyumlu şehir kartları.
const egeAgricultureProducts = {
  "İzmir": ["🫒", "🍇", "🌿"],
  "Aydın": ["🟣", "🫒", "☁️"],
  "Manisa": ["🍇", "🌿", "🫒"],
  "Muğla": ["🫒", "🍊", "🥬"],
  "Denizli": ["🍇", "☁️", "🌿"],
  "Uşak": ["🌾", "🌺", "🥔"],
  "Kütahya": ["🌾", "🌺", "🥔"],
  "Afyonkarahisar": ["🌺", "🥔", "🌾"]
};

const egeAgricultureInfo = {
  "İzmir": { products: ["🫒 Zeytin yetişir.", "🍇 Üzüm yetişir.", "🌿 Tütün yetişir."], zone: "kiyi" },
  "Aydın": { products: ["🟣 İncir yetişir.", "🫒 Zeytin yetişir.", "☁️ Pamuk yetişir."], zone: "kiyi" },
  "Manisa": { products: ["🍇 Üzüm yetişir.", "🌿 Tütün yetişir.", "🫒 Zeytin yetişir."], zone: "kiyi" },
  "Muğla": { products: ["🫒 Zeytin yetişir.", "🍊 Turunçgil yetişir.", "🥬 Seracılık ve sebzecilik yapılır."], zone: "kiyi" },
  "Denizli": { products: ["🍇 Üzüm yetişir.", "☁️ Pamuk yetişir.", "🌿 Tütün yetişir."], zone: "gecis" },
  "Uşak": { products: ["🌾 Tahıl yetişir.", "🌺 Haşhaş yetişir.", "🥔 Patates yetişir."], zone: "icbati" },
  "Kütahya": { products: ["🌾 Tahıl yetişir.", "🌺 Haşhaş yetişir.", "🥔 Patates yetişir."], zone: "icbati" },
  "Afyonkarahisar": { products: ["🌺 Haşhaş yetişir.", "🥔 Patates yetişir.", "🌾 Buğday ve arpa yetişir."], zone: "icbati" }
};

const egeRegionalAgricultureText = {
  kiyi: [
    "Kıyı Ege’de zeytin, üzüm, incir, tütün ve pamuk tarımı öne çıkar.",
    "Akdeniz iklimi yaz kuraklığına dayanıklı ürünleri destekler.",
    "KPSS’de Aydın incir; Manisa üzüm; İzmir zeytin, üzüm ve tütünle ayırt edilir."
  ],
  gecis: [
    "İç Ege geçiş alanlarında üzüm, pamuk, tütün ve tahıl birlikte görülebilir.",
    "Kıyıdan iç kesimlere gidildikçe karasallık artar.",
    "Denizli çevresi Ege ile iç kesimler arasında tarımsal geçiş özelliği taşır."
  ],
  icbati: [
    "İç Batı Anadolu’da tahıl, haşhaş, patates ve hayvancılık öne çıkar.",
    "Yükselti ve karasallık kıyı Ege ürünlerinin azalmasına neden olur.",
    "KPSS’de Afyonkarahisar haşhaş ve patates; Kütahya-Uşak tahıl ve haşhaşla akılda tutulur."
  ],
  genel: [
    "Ege Bölgesi’nde zeytin, üzüm, incir, tütün, pamuk, haşhaş, patates ve tahıl öne çıkar.",
    "Kıyı Ege’de Akdeniz iklimi; İç Batı Anadolu’da karasal etki tarım ürünlerini değiştirir.",
    "Bölgede ürün çeşitliliği fazladır; kıyıdan iç kesimlere gidildikçe karasallık artar."
  ]
};

const egeLabelOffsets = {
  "İzmir": [-18, -4],
  "Aydın": [-8, 18],
  "Manisa": [20, -18],
  "Muğla": [-8, 26],
  "Denizli": [34, 8],
  "Uşak": [40, -18],
  "Kütahya": [38, -22],
  "Afyonkarahisar": [50, 10]
};

const akdenizLabelOffsets = {
  "Antalya": [-28, 18], "Mersin": [10, 18], "Adana": [20, 4], "Hatay": [18, 28],
  "Osmaniye": [22, -8], "Kahramanmaraş": [36, -16], "Isparta": [-14, -18], "Burdur": [-20, 10]
};

const icAnadoluLabelOffsets = {
  "Ankara": [-18, -8], "Konya": [-16, 18], "Eskişehir": [-28, -10], "Kayseri": [34, -4],
  "Sivas": [44, -16], "Yozgat": [18, -20], "Kırıkkale": [8, -18], "Kırşehir": [12, 8],
  "Aksaray": [-6, 26], "Niğde": [18, 26], "Nevşehir": [22, 8], "Çankırı": [4, -28], "Karaman": [-4, 32]
};

const doguAnadoluLabelOffsets = {
  "Erzurum": [8, -18], "Erzincan": [-22, -8], "Kars": [28, -18], "Ardahan": [32, -28],
  "Ağrı": [28, 2], "Iğdır": [40, 8], "Van": [26, 24], "Bitlis": [0, 24],
  "Muş": [-8, 8], "Bingöl": [-28, 8], "Elazığ": [-36, 22], "Malatya": [-46, 30],
  "Tunceli": [-28, -12], "Hakkari": [34, 36]
};



// 36.0: Karadeniz Bölgesi tarım atlası ve KPSS uyumlu şehir kartları.
const karadenizAgricultureProducts = {
  "Düzce": ["🌰", "🌽", "🥬"],
  "Zonguldak": ["🌽", "🥬", "🌰"],
  "Bartın": ["🌽", "🥬", "🌰"],
  "Karabük": ["🌾", "🍎", "🌽"],
  "Kastamonu": ["🌾", "🌽", "🍎"],
  "Sinop": ["🌽", "🌾", "🥬"],
  "Samsun": ["🌿", "🌽", "🍚"],
  "Ordu": ["🌰", "🌽", "🥬"],
  "Giresun": ["🌰", "🍵", "🌽"],
  "Trabzon": ["🍵", "🌰", "🌽"],
  "Rize": ["🍵", "🌽", "🥝"],
  "Artvin": ["🍵", "🌰", "🍎"],
  "Bolu": ["🌾", "🍎", "🥔"],
  "Amasya": ["🍎", "🌾", "🌽"],
  "Tokat": ["🌿", "🍇", "🌾"],
  "Çorum": ["🌾", "🌽", "🍎"],
  "Gümüşhane": ["🍎", "🌾", "🌰"],
  "Bayburt": ["🌾", "🥔", "🍎"]
};

const karadenizAgricultureInfo = {
  "Düzce": { products: ["🌰 Fındık yetişir.", "🌽 Mısır yetişir.", "🥬 Sebzecilik yapılır."], zone: "bati" },
  "Zonguldak": { products: ["🌽 Mısır yetişir.", "🥬 Sebzecilik yapılır.", "🌰 Fındık yetişir."], zone: "bati" },
  "Bartın": { products: ["🌽 Mısır yetişir.", "🥬 Sebzecilik yapılır.", "🌰 Fındık yetişir."], zone: "bati" },
  "Karabük": { products: ["🌾 Tahıl yetişir.", "🍎 Meyvecilik yapılır.", "🌽 Mısır yetişir."], zone: "ic" },
  "Kastamonu": { products: ["🌾 Tahıl yetişir.", "🌽 Mısır yetişir.", "🍎 Meyvecilik yapılır."], zone: "bati" },
  "Sinop": { products: ["🌽 Mısır yetişir.", "🌾 Tahıl yetişir.", "🥬 Sebzecilik yapılır."], zone: "bati" },
  "Samsun": { products: ["🌿 Tütün yetişir.", "🌽 Mısır yetişir.", "🍚 Çeltik yetişir."], zone: "orta" },
  "Ordu": { products: ["🌰 Fındık yetişir.", "🌽 Mısır yetişir.", "🥬 Sebzecilik yapılır."], zone: "dogu" },
  "Giresun": { products: ["🌰 Fındık yetişir.", "🍵 Çay yetişir.", "🌽 Mısır yetişir."], zone: "dogu" },
  "Trabzon": { products: ["🍵 Çay yetişir.", "🌰 Fındık yetişir.", "🌽 Mısır yetişir."], zone: "dogu" },
  "Rize": { products: ["🍵 Çay yetişir.", "🌽 Mısır yetişir.", "🥝 Kivi yetişir."], zone: "dogu" },
  "Artvin": { products: ["🍵 Çay yetişir.", "🌰 Fındık yetişir.", "🍎 Meyvecilik yapılır."], zone: "dogu" },
  "Bolu": { products: ["🌾 Tahıl yetişir.", "🍎 Meyvecilik yapılır.", "🥔 Patates yetişir."], zone: "ic" },
  "Amasya": { products: ["🍎 Elma yetişir.", "🌾 Tahıl yetişir.", "🌽 Mısır yetişir."], zone: "ic" },
  "Tokat": { products: ["🌿 Tütün yetişir.", "🍇 Üzüm yetişir.", "🌾 Tahıl yetişir."], zone: "ic" },
  "Çorum": { products: ["🌾 Tahıl yetişir.", "🌽 Mısır yetişir.", "🍎 Meyvecilik yapılır."], zone: "ic" },
  "Gümüşhane": { products: ["🍎 Meyvecilik yapılır.", "🌾 Tahıl yetişir.", "🌰 Fındık yetişir."], zone: "ic" },
  "Bayburt": { products: ["🌾 Tahıl yetişir.", "🥔 Patates yetişir.", "🍎 Meyvecilik yapılır."], zone: "ic" }
};

const karadenizRegionalAgricultureText = {
  bati: [
    "Batı Karadeniz’de mısır, fındık, sebzecilik ve tahıl tarımı görülür.",
    "Kıyıda nemli iklim mısır ve sebzeciliği destekler; iç kesimlerde tahıl artar.",
    "KPSS’de Batı Karadeniz için mısır, fındık ve orman-nem ilişkisi akılda tutulur."
  ],
  orta: [
    "Orta Karadeniz’de Samsun çevresinde tütün, mısır ve çeltik öne çıkar.",
    "Bafra ve Çarşamba ovaları tarımsal üretimi artırır.",
    "KPSS’de Samsun için tütün, mısır ve delta ovalarında çeltik bilgisi önemlidir."
  ],
  dogu: [
    "Doğu Karadeniz’de çay, fındık ve mısır tarımı öne çıkar.",
    "Bol yağış ve nem çay ile fındık üretimini destekler.",
    "KPSS’de Rize çay; Ordu-Giresun fındık; Trabzon çay ve fındıkla ayırt edilir."
  ],
  ic: [
    "Karadeniz’in iç kesimlerinde tahıl, elma, patates ve tütün gibi ürünler görülür.",
    "Kıyıdan iç kesimlere gidildikçe karasallık artar, ürün deseni değişir.",
    "KPSS’de Amasya elma; Tokat tütün ve üzüm; Bayburt-Gümüşhane tahıl ve meyvecilikle hatırlanır."
  ],
  genel: [
    "Karadeniz Bölgesi’nde çay, fındık, mısır, tütün, çeltik, elma ve tahıl öne çıkar.",
    "Kıyı kesimlerde nemli iklim mısır, fındık ve çayı; iç kesimlerde karasallık tahıl ve meyveciliği destekler.",
    "Bölgede Rize çay, Ordu-Giresun fındık, Samsun tütün-mısır-çeltik, Amasya elma ile KPSS’de öne çıkar."
  ]
};

const karadenizLabelOffsets = {
  "Düzce": [-18, 16],
  "Zonguldak": [-8, -18],
  "Bartın": [8, -16],
  "Karabük": [18, 10],
  "Kastamonu": [8, -18],
  "Sinop": [4, -22],
  "Samsun": [6, -18],
  "Ordu": [10, -18],
  "Giresun": [12, -16],
  "Trabzon": [14, -18],
  "Rize": [18, -16],
  "Artvin": [30, -14],
  "Bolu": [-22, 18],
  "Amasya": [8, 18],
  "Tokat": [12, 26],
  "Çorum": [4, 22],
  "Gümüşhane": [20, 18],
  "Bayburt": [26, 20]
};



// 37.0: Güneydoğu Anadolu Bölgesi tarım atlası ve KPSS uyumlu şehir kartları.
const guneydoguAgricultureProducts = {
  "Gaziantep": ["🥜", "🫒", "🌶️"],
  "Şanlıurfa": ["☁️", "🌾", "🌽"],
  "Diyarbakır": ["🌾", "☁️", "🫘"],
  "Mardin": ["🌾", "🫘", "🍇"],
  "Batman": ["🌾", "☁️", "🫘"],
  "Siirt": ["🥜", "🍇", "🫒"],
  "Şırnak": ["🌾", "🫘", "🥜"],
  "Kilis": ["🫒", "🥜", "🌶️"],
  "Adıyaman": ["🥜", "☁️", "🍇"]
};

const guneydoguAgricultureInfo = {
  "Gaziantep": { products:["🥜 Antep fıstığı yetişir.","🫒 Zeytin yetişir.","🌶️ Kırmızı biber yetişir."], zone:"antep" },
  "Şanlıurfa": { products:["☁️ Pamuk yetişir.","🌾 Buğday yetişir.","🌽 Mısır yetişir."], zone:"gap" },
  "Diyarbakır": { products:["🌾 Buğday yetişir.","☁️ Pamuk yetişir.","🫘 Mercimek yetişir."], zone:"orta" },
  "Mardin": { products:["🌾 Buğday yetişir.","🫘 Mercimek yetişir.","🍇 Üzüm yetişir."], zone:"mardin" },
  "Batman": { products:["🌾 Buğday yetişir.","☁️ Pamuk yetişir.","🫘 Mercimek yetişir."], zone:"orta" },
  "Siirt": { products:["🥜 Antep fıstığı yetişir.","🍇 Üzüm yetişir.","🫒 Zeytin yetişir."], zone:"dogu" },
  "Şırnak": { products:["🌾 Buğday yetişir.","🫘 Mercimek yetişir.","🥜 Antep fıstığı yetişir."], zone:"dogu" },
  "Kilis": { products:["🫒 Zeytin yetişir.","🥜 Antep fıstığı yetişir.","🌶️ Kırmızı biber yetişir."], zone:"antep" },
  "Adıyaman": { products:["🥜 Antep fıstığı yetişir.","☁️ Pamuk yetişir.","🍇 Üzüm yetişir."], zone:"gap" }
};

const guneydoguRegionalAgricultureText = {
  gap:["GAP ile sulama imkânı artmış, pamuk, mısır ve buğday üretimi gelişmiştir.","Şanlıurfa ve Adıyaman çevresinde pamuk, tahıl ve Antep fıstığı öne çıkar.","KPSS'de Güneydoğu için sulama-tarım ilişkisi özellikle önemlidir."],
  orta:["Diyarbakır ve Batman çevresinde buğday, mercimek ve pamuk tarımı görülür.","Yazların çok sıcak ve kurak geçmesi sulamayı önemli hâle getirir.","Tahıl ve baklagiller bölgenin temel tarım ürünlerindendir."],
  mardin:["Mardin çevresinde buğday, mercimek, üzüm ve yer yer zeytin öne çıkar.","Kurak koşullar nedeniyle tahıl ve baklagiller yaygındır.","Bağcılık ve kuru tarım KPSS için ayırt edici bilgidir."],
  antep:["Gaziantep ve Kilis çevresinde Antep fıstığı, zeytin ve kırmızı biber öne çıkar.","Kuru tarım yaygındır; sulama olan yerlerde ürün çeşitliliği artar.","KPSS'de Gaziantep Antep fıstığıyla, Kilis zeytin ve fıstıkla hatırlanır."],
  dogu:["Siirt ve Şırnak çevresinde fıstık, üzüm, tahıl ve baklagiller görülür.","Dağlık alanlar tarımı sınırlandırır, ovalarda üretim yoğunlaşır.","Siirt fıstığı ve bağcılık bölgenin ayırt edici ürünlerindendir."],
  genel:["Güneydoğu Anadolu Bölgesi'nde buğday, mercimek, pamuk, Antep fıstığı, mısır, üzüm, zeytin ve kırmızı biber öne çıkar.","GAP ile sulama imkânı artmış, özellikle pamuk ve mısır üretimi gelişmiştir.","Bölge Türkiye'nin en sıcak ve kurak alanlarından olduğu için sulama tarımı çok önemlidir."]
};

const guneydoguLabelOffsets = {
  "Gaziantep": [-24, 10],
  "Şanlıurfa": [-4, 22],
  "Diyarbakır": [10, -18],
  "Mardin": [18, 18],
  "Batman": [20, -10],
  "Siirt": [28, -10],
  "Şırnak": [30, 22],
  "Kilis": [-28, 28],
  "Adıyaman": [-18, -20]
};

const agricultureProductsByRegion = {
  "Marmara": marmaraAgricultureProducts,
  "Ege": egeAgricultureProducts,
  "Akdeniz": akdenizAgricultureProducts,
  "İç Anadolu": icAnadoluAgricultureProducts,
  "Karadeniz": karadenizAgricultureProducts,
  "Doğu Anadolu": doguAnadoluAgricultureProducts,
  "Güneydoğu": guneydoguAgricultureProducts
};

const agricultureInfoByRegion = {
  "Marmara": marmaraAgricultureInfo,
  "Ege": egeAgricultureInfo,
  "Akdeniz": akdenizAgricultureInfo,
  "İç Anadolu": icAnadoluAgricultureInfo,
  "Karadeniz": karadenizAgricultureInfo,
  "Doğu Anadolu": doguAnadoluAgricultureInfo,
  "Güneydoğu": guneydoguAgricultureInfo
};

const agricultureRegionalTextByRegion = {
  "Marmara": marmaraRegionalAgricultureText,
  "Ege": egeRegionalAgricultureText,
  "Akdeniz": akdenizRegionalAgricultureText,
  "İç Anadolu": icAnadoluRegionalAgricultureText,
  "Karadeniz": karadenizRegionalAgricultureText,
  "Doğu Anadolu": doguAnadoluRegionalAgricultureText,
  "Güneydoğu": guneydoguRegionalAgricultureText
};

const agricultureLabelOffsetsByRegion = {
  "Marmara": marmaraLabelOffsets,
  "Ege": egeLabelOffsets,
  "Akdeniz": akdenizLabelOffsets,
  "İç Anadolu": icAnadoluLabelOffsets,
  "Karadeniz": karadenizLabelOffsets,
  "Doğu Anadolu": doguAnadoluLabelOffsets,
  "Güneydoğu": guneydoguLabelOffsets
};

function agricultureRegionOfCity(cityName) {
  return Object.keys(agricultureRegions).find(region => (agricultureRegions[region] || []).includes(cityName));
}

function getAgricultureProducts(cityName, region = activeAgricultureRegion) {
  const cityRegion = agricultureRegionOfCity(cityName) || region;
  return (agricultureProductsByRegion[cityRegion] && agricultureProductsByRegion[cityRegion][cityName]) || [];
}

function getAgricultureInfo(cityName, region = activeAgricultureRegion) {
  const cityRegion = agricultureRegionOfCity(cityName) || region;
  return agricultureInfoByRegion[cityRegion] && agricultureInfoByRegion[cityRegion][cityName];
}

function getRegionalAgricultureText(region = activeAgricultureRegion) {
  return agricultureRegionalTextByRegion[region] || marmaraRegionalAgricultureText;
}

function getLabelOffset(cityName, region = activeAgricultureRegion) {
  const cityRegion = agricultureRegionOfCity(cityName) || region;
  const offsets = agricultureLabelOffsetsByRegion[cityRegion] || {};
  return offsets[cityName] || [0, 0];
}

function ensureRegionAtlas() {
  if (regionAtlasEl) return regionAtlasEl;
  const mapBox = document.querySelector(".turkeyMap");
  regionAtlasEl = document.createElement("div");
  regionAtlasEl.className = "regionAtlas";
  regionAtlasEl.style.display = "none";
  regionAtlasEl.innerHTML = `
    <div class="regionTabs" role="tablist" aria-label="Tarım bölgeleri"></div>
    <svg id="regionAtlasSvg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" aria-label="Büyük bölge tarım haritası"></svg>`;
  if (mapBox) mapBox.appendChild(regionAtlasEl);

  regionAtlasSvgEl = regionAtlasEl.querySelector("#regionAtlasSvg");
  setupRegionAtlasInteractions();

  const tabs = regionAtlasEl.querySelector(".regionTabs");
  Object.keys(agricultureRegions).forEach(region => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = region;
    btn.dataset.region = region;
    btn.title = region === "Marmara" ? "Marmara tarım haritası" : "Sonraki adımda eklenecek";
    btn.addEventListener("click", () => {
      activeAgricultureRegion = region;
      renderRegionAtlas(region);
    });
    tabs.appendChild(btn);
  });
  return regionAtlasEl;
}


function resetRegionAtlasView() {
  // Harita büyük başlar; kullanıcı taşan kısmı sürükleyerek gezer.
  if (activeAgricultureRegion === "Ege") {
    regionAtlasState = { scale: 1.5, tx: -245, ty: -125 };
  } else if (activeAgricultureRegion === "Akdeniz") {
    regionAtlasState = { scale: 1.48, tx: -235, ty: -135 };
  } else if (activeAgricultureRegion === "İç Anadolu") {
    regionAtlasState = { scale: 1.42, tx: -205, ty: -120 };
  } else if (activeAgricultureRegion === "Doğu Anadolu") {
    regionAtlasState = { scale: 1.42, tx: -210, ty: -120 };
  } else if (activeAgricultureRegion === "Karadeniz") {
    regionAtlasState = { scale: 1.52, tx: -260, ty: -135 };
  } else if (activeAgricultureRegion === "Güneydoğu") {
    regionAtlasState = { scale: 1.55, tx: -260, ty: -145 };
  } else {
    regionAtlasState = { scale: 1.7, tx: -350, ty: -185 };
  }
  applyRegionAtlasTransform();
}

function clampRegionAtlasScale(value) {
  return Math.min(3.2, Math.max(0.82, value));
}

function clampRegionAtlasState() {
  const scale = regionAtlasState.scale;
  const extraX = Math.max(0, (1000 * scale - 1000) / 2) + 460;
  const extraY = Math.max(0, (560 * scale - 560) / 2) + 260;
  regionAtlasState.tx = Math.min(extraX, Math.max(-extraX, regionAtlasState.tx));
  regionAtlasState.ty = Math.min(extraY, Math.max(-extraY, regionAtlasState.ty));
}

function applyRegionAtlasTransform() {
  if (!regionAtlasContentEl) return;
  clampRegionAtlasState();
  regionAtlasContentEl.setAttribute(
    "transform",
    `translate(${regionAtlasState.tx.toFixed(2)} ${regionAtlasState.ty.toFixed(2)}) scale(${regionAtlasState.scale.toFixed(3)})`
  );
}

function getRegionSvgPoint(clientX, clientY) {
  const target = regionAtlasSvgEl || (regionAtlasEl && regionAtlasEl.querySelector("#regionAtlasSvg"));
  if (!target) return { x: 0, y: 0 };
  const rect = target.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 1000,
    y: ((clientY - rect.top) / rect.height) * 560
  };
}

function setupRegionAtlasInteractions() {
  const target = regionAtlasSvgEl || (regionAtlasEl && regionAtlasEl.querySelector("#regionAtlasSvg"));
  if (!target || target.dataset.panReady === "true") return;
  target.dataset.panReady = "true";

  target.addEventListener("pointerdown", (event) => {
    target.setPointerCapture(event.pointerId);
    const p = getRegionSvgPoint(event.clientX, event.clientY);
    regionAtlasPointerState.touches.set(event.pointerId, p);

    if (regionAtlasPointerState.touches.size === 1) {
      regionAtlasPointerState.isDragging = true;
      regionAtlasPointerState.lastX = p.x;
      regionAtlasPointerState.lastY = p.y;
    }

    if (regionAtlasPointerState.touches.size === 2) {
      const pts = [...regionAtlasPointerState.touches.values()];
      regionAtlasPointerState.lastTouchDistance = distance(pts[0], pts[1]);
      regionAtlasPointerState.lastTouchCenter = center(pts[0], pts[1]);
    }
  });

  target.addEventListener("pointermove", (event) => {
    if (!regionAtlasPointerState.touches.has(event.pointerId)) return;
    const p = getRegionSvgPoint(event.clientX, event.clientY);
    regionAtlasPointerState.touches.set(event.pointerId, p);

    if (regionAtlasPointerState.touches.size === 1 && regionAtlasPointerState.isDragging) {
      regionAtlasState.tx += p.x - regionAtlasPointerState.lastX;
      regionAtlasState.ty += p.y - regionAtlasPointerState.lastY;
      regionAtlasPointerState.lastX = p.x;
      regionAtlasPointerState.lastY = p.y;
      applyRegionAtlasTransform();
    }

    if (regionAtlasPointerState.touches.size === 2) {
      const pts = [...regionAtlasPointerState.touches.values()];
      const newDistance = distance(pts[0], pts[1]);
      const newCenter = center(pts[0], pts[1]);

      if (regionAtlasPointerState.lastTouchDistance) {
        const scaleRatio = newDistance / regionAtlasPointerState.lastTouchDistance;
        regionAtlasState.scale = clampRegionAtlasScale(regionAtlasState.scale * scaleRatio);

        if (regionAtlasPointerState.lastTouchCenter) {
          regionAtlasState.tx += newCenter.x - regionAtlasPointerState.lastTouchCenter.x;
          regionAtlasState.ty += newCenter.y - regionAtlasPointerState.lastTouchCenter.y;
        }

        applyRegionAtlasTransform();
      }

      regionAtlasPointerState.lastTouchDistance = newDistance;
      regionAtlasPointerState.lastTouchCenter = newCenter;
    }
  });

  const end = (event) => {
    regionAtlasPointerState.touches.delete(event.pointerId);
    regionAtlasPointerState.isDragging = false;

    if (regionAtlasPointerState.touches.size === 1) {
      const p = [...regionAtlasPointerState.touches.values()][0];
      regionAtlasPointerState.isDragging = true;
      regionAtlasPointerState.lastX = p.x;
      regionAtlasPointerState.lastY = p.y;
    }

    if (regionAtlasPointerState.touches.size < 2) {
      regionAtlasPointerState.lastTouchDistance = null;
      regionAtlasPointerState.lastTouchCenter = null;
    }
  };

  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);

  target.addEventListener("wheel", (event) => {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.10 : 0.10;
    regionAtlasState.scale = clampRegionAtlasScale(regionAtlasState.scale + delta);
    applyRegionAtlasTransform();
  }, { passive: false });
}

function calculateFeatureBounds(features) {
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  features.forEach(feature => flattenCoordinates(feature.geometry).forEach(([lon, lat]) => {
    minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
  }));
  return { minLon, maxLon, minLat, maxLat };
}

function projectInBounds(lon, lat, bounds) {
  // 32.0: Temel Marmara haritası normal projekte edilir; büyütme/pan ayrı transform ile yapılır.
  const padX = 66, padY = 62, usableW = 1000 - padX * 2, usableH = 560 - padY * 2;
  const x = padX + ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * usableW;
  const y = padY + ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * usableH;
  return [x, y];
}

function regionRingPath(ring, bounds) {
  return ring.map(([lon, lat], index) => {
    const [x, y] = projectInBounds(lon, lat, bounds);
    return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z";
}

function regionGeometryPath(geometry, bounds) {
  if (geometry.type === "Polygon") return geometry.coordinates.map(ring => regionRingPath(ring, bounds)).join(" ");
  if (geometry.type === "MultiPolygon") return geometry.coordinates.flatMap(poly => poly.map(ring => regionRingPath(ring, bounds))).join(" ");
  return "";
}

function centroidInBounds(feature, bounds) {
  const coords = flattenCoordinates(feature.geometry);
  let sx = 0, sy = 0;
  coords.forEach(([lon, lat]) => {
    const [x, y] = projectInBounds(lon, lat, bounds);
    sx += x; sy += y;
  });
  return [sx / coords.length, sy / coords.length];
}

function renderRegionAtlas(region = "Marmara") {
  const atlas = ensureRegionAtlas();
  const svgAtlas = atlas.querySelector("#regionAtlasSvg");
  if (!svgAtlas || !provinceFeaturesCache.length) return;
  atlas.querySelectorAll(".regionTabs button").forEach(btn => btn.classList.toggle("active", btn.dataset.region === region));

  const names = agricultureRegions[region] || [];
  const features = provinceFeaturesCache.filter(feature => names.includes(provinceName(feature)));
  if (!features.length) {
    svgAtlas.innerHTML = `
      <rect x="0" y="0" width="1000" height="560" class="regionAtlasSea"></rect>
      <text x="500" y="250" class="regionAtlasTitle">${region} Bölgesi</text>
      <text x="500" y="285" class="regionAtlasSub">Bu bölgeyi sonraki adımda aynı harita motoruna bağlayacağız.</text>`;
    showAgricultureInfoCard(region);
    return;
  }

  const bounds = calculateFeatureBounds(features);
  svgAtlas.innerHTML = `
    <defs><filter id="regionSoftShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="0.28"/></filter></defs>
    <rect x="0" y="0" width="1000" height="560" class="regionAtlasSea"></rect>
    <g id="regionAtlasContent"></g>`;

  regionAtlasContentEl = svgAtlas.querySelector("#regionAtlasContent");

  features.forEach(feature => {
    const name = provinceName(feature);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", regionGeometryPath(feature.geometry, bounds));
    path.setAttribute("class", "regionProvince");
    path.dataset.name = name;
    path.addEventListener("click", () => showAgricultureInfoCard(name));
    (regionAtlasContentEl || svgAtlas).appendChild(path);
  });

  features.forEach(feature => {
    const name = provinceName(feature);
    const products = getAgricultureProducts(name, region);
    const [cx0, cy0] = centroidInBounds(feature, bounds);
    const [ox, oy] = getLabelOffset(name, region);
    const cx = cx0 + ox, cy = cy0 + oy;
    const label = products.join("");
    const w = Math.max(42, products.length * 28 + 10);

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "regionProductLabel");
    g.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);

    const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bg.setAttribute("x", -w / 2); bg.setAttribute("y", -18);
    bg.setAttribute("width", w); bg.setAttribute("height", 36);
    bg.setAttribute("rx", 15); bg.setAttribute("class", "regionProductBg");

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", 0); text.setAttribute("y", 0);
    text.setAttribute("class", "regionProductText");
    text.textContent = label;

    const cityNameText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    cityNameText.setAttribute("x", 0); cityNameText.setAttribute("y", 33);
    cityNameText.setAttribute("class", "regionCityNameText");
    cityNameText.textContent = name;

    g.appendChild(bg); g.appendChild(text); g.appendChild(cityNameText);
    g.addEventListener("click", () => showAgricultureInfoCard(name));
    (regionAtlasContentEl || svgAtlas).appendChild(g);
  });

  resetRegionAtlasView();
  if (features.length) showAgricultureInfoCard(region);
}

function appendAgricultureSection(title, lines) {
  const header = document.createElement("li");
  header.className = "agriSectionTitle";
  header.textContent = title;
  cityInfoFeatures.appendChild(header);

  lines.forEach(item => {
    const li = document.createElement("li");
    li.className = "agriInfoLine";
    li.textContent = item;
    cityInfoFeatures.appendChild(li);
  });
}

function showAgricultureInfoCard(cityName) {
  if (!cityInfoCard) return;
  if (cityInfoBlockTitle) cityInfoBlockTitle.textContent = "🌾 Tarım Özellikleri";

  const isRegionName = Object.prototype.hasOwnProperty.call(agricultureRegions, cityName);
  if (isRegionName) {
    const regionText = getRegionalAgricultureText(cityName);
    cityInfoTitle.textContent = `${cityName} Tarım`;
    cityInfoSubtitle.textContent = "Bölge Tarımı";
    cityInfoFeatures.innerHTML = "";

    appendAgricultureSection("Bölge Tarımı", regionText.genel || marmaraRegionalAgricultureText.genel);
    cityInfoCard.classList.add("active");
    return;
  }

  const cityRegion = agricultureRegionOfCity(cityName) || activeAgricultureRegion;
  const info = getAgricultureInfo(cityName, cityRegion);
  const emojiProducts = getAgricultureProducts(cityName, cityRegion);
  const cityProducts = info ? info.products : emojiProducts.map(product => `${product} Yetişir.`);
  const regionText = getRegionalAgricultureText(cityRegion);
  const regionalLines = regionText[(info && info.zone) || "genel"] || regionText.genel || marmaraRegionalAgricultureText.genel;

  cityInfoTitle.textContent = `${cityName} Tarım`;
  cityInfoSubtitle.textContent = emojiProducts.join(" ");
  cityInfoFeatures.innerHTML = "";

  appendAgricultureSection("Şehir Tarımı", cityProducts);
  appendAgricultureSection("Bölge Tarımı", regionalLines);

  cityInfoCard.classList.add("active");
}

function applyTopicMode(topic) {
  activeTopic = topic;
  document.body.classList.toggle("topic-iklim", topic === "İklim");
  document.body.classList.toggle("topic-tarim", topic === "Tarım");

  const atlas = ensureRegionAtlas();
  const climateLegend = document.querySelector(".climateLegend");
  const zoomBox = document.querySelector(".zoom");

  if (svg) svg.style.display = topic === "Tarım" ? "none" : "";
  if (atlas) atlas.style.display = topic === "Tarım" ? "flex" : "none";
  if (climateLegend) climateLegend.style.display = topic === "İklim" ? "grid" : "none";
  if (zoomBox) zoomBox.style.display = topic === "Tarım" ? "none" : "";

  if (topic === "Tarım") {
    renderRegionAtlas(activeAgricultureRegion);
  } else if (provinceFeaturesCache.length) {
    showCityInfoCard(activeCityName || "İstanbul");
  }
}

function setTopic(topic) {
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b.dataset.topic === topic));
  const topicSelect = document.getElementById("topicSelect");
  if (topicSelect && topicSelect.value !== topic) topicSelect.value = topic;
  applyTopicMode(topic);
}

// 25.0: Tüm şehirler için çoklu soru motoru.
// Özel soru bankası olan şehirlerde 5 soruya kadar gösterir.
// Özel soru yoksa şehir kartındaki bilgilere göre otomatik 5 soru üretir.


function renderCityInfoSlide(info) {
  if (cityInfoBlockTitle) cityInfoBlockTitle.textContent = "🌦 İklim Özellikleri";
  cityInfoTitle.textContent = info.title;
  cityInfoSubtitle.textContent = info.subtitle;
  cityInfoFeatures.innerHTML = "";

  const swipeHint = document.createElement("div");
  swipeHint.className = "citySwipeHint";
  swipeHint.textContent = `${info.title} iklim soruları için kaydır 👉`;
  cityInfoFeatures.appendChild(swipeHint);

  info.features.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    cityInfoFeatures.appendChild(li);
  });
}

function renderCityQuestionSlide(info) {
  if (cityInfoBlockTitle) cityInfoBlockTitle.textContent = "❓ İklim Sorusu";
  const questions = generateClimateQuestions(info.title, info);
  const questionIndex = Math.max(0, Math.min(cityCardSlide - 1, questions.length - 1));
  const q = questions[questionIndex];

  cityInfoTitle.textContent = `${info.title} İklim Sorusu`;
  cityInfoSubtitle.textContent = `${questionIndex + 1}. Soru`;

  cityInfoFeatures.innerHTML = "";

  const box = document.createElement("div");
  box.className = "questionSlide";

  const progress = document.createElement("div");
  progress.className = "questionProgress";
  progress.textContent = `${questionIndex + 1} / ${questions.length}`;
  box.appendChild(progress);

  const question = document.createElement("p");
  question.className = "questionText";
  question.textContent = q.question;
  box.appendChild(question);

  q.choices.forEach((choice, index) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "questionChoice";
    row.textContent = `${String.fromCharCode(65 + index)}) ${choice}`;
    row.dataset.correct = choice === q.answer ? "true" : "false";

    row.addEventListener("click", () => {
      if (box.dataset.answered === "true") return;
      box.dataset.answered = "true";

      box.querySelectorAll(".questionChoice").forEach(option => {
        option.disabled = true;
        if (option.dataset.correct === "true") option.classList.add("correct");
      });

      if (row.dataset.correct === "true") {
        row.classList.add("selectedCorrect");
        answer.textContent = "Doğru!";
      } else {
        row.classList.add("wrong");
        answer.textContent = `Yanlış. Doğru cevap: ${q.answer}`;
      }

      answer.classList.add("visible");
    });

    box.appendChild(row);
  });

  const answer = document.createElement("p");
  answer.className = "questionAnswer";
  answer.textContent = "";
  box.appendChild(answer);

  const note = document.createElement("p");
  note.className = "questionNote";
  note.textContent = questionIndex + 1 < questions.length
    ? "Sonraki soru için sola, bilgi kartına dönmek için sağa kaydır."
    : "Bilgi kartına dönmek için sağa kaydır.";
  box.appendChild(note);

  cityInfoFeatures.appendChild(box);
}

function renderCityCardSlide(info) {
  if (cityCardSlide === 0) {
    renderCityInfoSlide(info);
  } else {
    renderCityQuestionSlide(info);
  }
}

function setupCityCardSwipe() {
  if (!cityInfoCard || cityInfoCard.dataset.swipeReady === "true") return;
  cityInfoCard.dataset.swipeReady = "true";

  cityInfoCard.addEventListener("pointerdown", (event) => {
    cityCardSwipe.active = true;
    cityCardSwipe.startX = event.clientX;
    cityCardSwipe.startY = event.clientY;
  });

  cityInfoCard.addEventListener("pointerup", (event) => {
    if (!cityCardSwipe.active) return;
    const dx = event.clientX - cityCardSwipe.startX;
    const dy = event.clientY - cityCardSwipe.startY;
    cityCardSwipe.active = false;

    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;

    const info = cityInfoCards[activeCityName];
    if (!info) return;

    const questions = generateClimateQuestions(activeCityName, info);
    const maxSlide = questions.length;

    if (dx < 0) {
      cityCardSlide = Math.min(maxSlide, cityCardSlide + 1);
    } else {
      cityCardSlide = Math.max(0, cityCardSlide - 1);
    }

    renderCityCardSlide(info);
  });
}


function showCityInfoCard(cityName) {
  const info = cityInfoCards[cityName] || {
    title: cityName,
    subtitle: "İklim bilgisi eklenecek",
    region: `${cityName} için bölge ve konum bilgisi sonraki veri girişinde doldurulacak.`,
    features: [
      "Bu il için iklim özellikleri veri tabanına eklendikçe burada görünecek.",
      "Harita tıklaması ve şehir seçimi aktif çalışıyor.",
      "Şehir bilgi kartı sabit kalır; boş alana tıklayınca kapanmaz."
    ]
  };
  if (!cityInfoCard) return;

  activeCityName = cityName;
  cityCardSlide = 0;
  renderCityCardSlide(info);
  setupCityCardSwipe();

  cityInfoCard.classList.add("active");
}


function provinceName(feature) {
  const p = feature.properties || {};
  return p.name || p.NAME_1 || p.Name || p.il_adi || p.province || p.city || "İl";
}

function flattenCoordinates(geometry) {
  const coords = [];
  const walk = (arr) => {
    if (!Array.isArray(arr)) return;
    if (typeof arr[0] === "number" && typeof arr[1] === "number") {
      coords.push(arr);
    } else {
      arr.forEach(walk);
    }
  };
  walk(geometry.coordinates);
  return coords;
}

function calculateBounds(features) {
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;

  features.forEach(feature => {
    flattenCoordinates(feature.geometry).forEach(([lon, lat]) => {
      minLon = Math.min(minLon, lon);
      maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    });
  });

  return { minLon, maxLon, minLat, maxLat };
}

function project(lon, lat) {
  const w = 1000;
  const h = 560;
  const padX = 78;
  const padY = 84;
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;

  const x = padX + ((lon - geoBounds.minLon) / (geoBounds.maxLon - geoBounds.minLon)) * usableW;
  const y = padY + ((geoBounds.maxLat - lat) / (geoBounds.maxLat - geoBounds.minLat)) * usableH;
  return [x, y];
}

function ringPath(ring) {
  return ring.map(([lon, lat], index) => {
    const [x, y] = project(lon, lat);
    return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z";
}

function geometryPath(geometry) {
  if (geometry.type === "Polygon") {
    return geometry.coordinates.map(ringPath).join(" ");
  }

  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.flatMap(poly => poly.map(ringPath)).join(" ");
  }

  return "";
}

function centroidOfFeature(feature) {
  const coords = flattenCoordinates(feature.geometry);
  let sx = 0, sy = 0;

  coords.forEach(([lon, lat]) => {
    const [x, y] = project(lon, lat);
    sx += x;
    sy += y;
  });

  return [sx / coords.length, sy / coords.length];
}

function applyTransform() {
  clampMapState();
  mapGroup.setAttribute(
    "transform",
    `translate(${mapState.tx.toFixed(2)} ${mapState.ty.toFixed(2)}) scale(${mapState.scale.toFixed(3)})`
  );
}

function clampScale(value) {
  return Math.min(3.15, Math.max(0.78, value));
}

function clampMapState() {
  // 11.8: Harita merkez ayarı korunur; doğuya yaklaşmak için sola kaydırma payı artırıldı.
  const maxRight = 85;
  const maxLeft = 175;
  const maxY = 55;
  mapState.tx = Math.min(maxRight, Math.max(-maxLeft, mapState.tx));
  mapState.ty = Math.min(10 + maxY, Math.max(10 - maxY, mapState.ty));
}

function clearSelectedCityLabel() {
  selectedCityLayer.innerHTML = "";
}

function showClickedCityName(cityName, x, y) {
  clearSelectedCityLabel();

  const width = Math.max(82, cityName.length * 12 + 24);
  const height = 30;

  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("transform", `translate(${x} ${y - 22})`);

  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", -width / 2);
  rect.setAttribute("y", -height / 2);
  rect.setAttribute("rx", 15);
  rect.setAttribute("ry", 15);
  rect.setAttribute("width", width);
  rect.setAttribute("height", height);
  rect.setAttribute("class", "clicked-city-label-bg");

  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", 0);
  text.setAttribute("y", 1);
  text.setAttribute("class", "clicked-city-label-text");
  text.textContent = cityName;

  g.appendChild(rect);
  g.appendChild(text);
  selectedCityLayer.appendChild(g);
}

function selectProvince(path, feature) {
  if (selectedProvince) {
    selectedProvince.classList.remove("selected");
  }

  selectedProvince = path;
  selectedProvince.classList.add("selected");

  const name = provinceName(feature);
  const [x, y] = centroidOfFeature(feature);
  showClickedCityName(name, x, y);
  showCityInfoCard(name);
}

function renderTurkey(features) {
  provinceFeaturesCache = features;
  provinceLayer.innerHTML = "";
  if (turkeyClimateClip) turkeyClimateClip.innerHTML = "";
  geoBounds = calculateBounds(features);

  features.forEach(feature => {
    const d = geometryPath(feature.geometry);

    if (turkeyClimateClip) {
      const clipPart = document.createElementNS("http://www.w3.org/2000/svg", "path");
      clipPart.setAttribute("d", d);
      turkeyClimateClip.appendChild(clipPart);
    }

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);

    const name = provinceName(feature);
    path.setAttribute("class", "province");
    path.dataset.name = name;

    path.addEventListener("click", (event) => {
      event.stopPropagation();
      selectProvince(path, feature);
    });

    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = name;
    path.appendChild(title);

    provinceLayer.appendChild(path);
  });

  applyTransform();

  const istanbulPath = [...provinceLayer.querySelectorAll(".province")].find(path => path.dataset.name === "İstanbul");
  const istanbulFeature = features.find(feature => provinceName(feature) === "İstanbul");
  if (istanbulPath && istanbulFeature && !selectedProvince) {
    selectProvince(istanbulPath, istanbulFeature);
  } else {
    showCityInfoCard("İstanbul");
  }

  applyTopicMode(activeTopic);
}

svg.addEventListener("click", (event) => {
  // 11.8: Boş harita alanına tıklayınca şehir kartı ve seçili il kapanmaz.
  if (event.target.classList && event.target.classList.contains("province")) return;
});


document.addEventListener("click", (event) => {
  // 11.8: Kart sabit olduğu için genel sayfa tıklamaları kartı kapatmaz.
});

function initTurkeyMap() {
  fetch("https://cdn.jsdelivr.net/gh/alpers/Turkey-Maps-GeoJSON@master/tr-cities.json")
    .then(response => {
      if (!response.ok) throw new Error("Harita verisi alınamadı.");
      return response.json();
    })
    .then(data => renderTurkey(data.features))
    .catch(() => {
      const hint = document.querySelector(".hint");
      if (hint) hint.textContent = "Türkiye il haritası yüklenemedi. İnternet bağlantısı veya GeoJSON kaynağı engellenmiş olabilir.";
    });
}

function getSvgPoint(clientX, clientY) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 1000,
    y: ((clientY - rect.top) / rect.height) * 560
  };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function center(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

svg.addEventListener("pointerdown", (event) => {
  svg.setPointerCapture(event.pointerId);
  const p = getSvgPoint(event.clientX, event.clientY);
  pointerState.touches.set(event.pointerId, p);

  if (pointerState.touches.size === 1) {
    pointerState.isDragging = true;
    pointerState.lastX = p.x;
    pointerState.lastY = p.y;
  }

  if (pointerState.touches.size === 2) {
    const pts = [...pointerState.touches.values()];
    pointerState.lastTouchDistance = distance(pts[0], pts[1]);
    pointerState.lastTouchCenter = center(pts[0], pts[1]);
  }
});

svg.addEventListener("pointermove", (event) => {
  if (!pointerState.touches.has(event.pointerId)) return;

  const p = getSvgPoint(event.clientX, event.clientY);
  pointerState.touches.set(event.pointerId, p);

  if (pointerState.touches.size === 1 && pointerState.isDragging) {
    mapState.tx += p.x - pointerState.lastX;
    mapState.ty += p.y - pointerState.lastY;
    pointerState.lastX = p.x;
    pointerState.lastY = p.y;
    applyTransform();
  }

  if (pointerState.touches.size === 2) {
    const pts = [...pointerState.touches.values()];
    const newDistance = distance(pts[0], pts[1]);
    const newCenter = center(pts[0], pts[1]);

    if (pointerState.lastTouchDistance) {
      const scaleRatio = newDistance / pointerState.lastTouchDistance;
      mapState.scale = clampScale(mapState.scale * scaleRatio);

      if (pointerState.lastTouchCenter) {
        mapState.tx += newCenter.x - pointerState.lastTouchCenter.x;
        mapState.ty += newCenter.y - pointerState.lastTouchCenter.y;
      }

      applyTransform();
    }

    pointerState.lastTouchDistance = newDistance;
    pointerState.lastTouchCenter = newCenter;
  }
});

function pointerEnd(event) {
  pointerState.touches.delete(event.pointerId);
  pointerState.isDragging = false;

  if (pointerState.touches.size === 1) {
    const p = [...pointerState.touches.values()][0];
    pointerState.isDragging = true;
    pointerState.lastX = p.x;
    pointerState.lastY = p.y;
  }

  if (pointerState.touches.size < 2) {
    pointerState.lastTouchDistance = null;
    pointerState.lastTouchCenter = null;
  }
}

svg.addEventListener("pointerup", pointerEnd);
svg.addEventListener("pointercancel", pointerEnd);

svg.addEventListener("wheel", (event) => {
  event.preventDefault();
  const delta = event.deltaY > 0 ? -0.08 : 0.08;
  mapState.scale = clampScale(mapState.scale + delta);
  applyTransform();
}, { passive: false });

document.getElementById("zoomInBtn").addEventListener("click", () => {
  mapState.scale = clampScale(mapState.scale + 0.14);
  applyTransform();
});

document.getElementById("zoomOutBtn").addEventListener("click", () => {
  mapState.scale = clampScale(mapState.scale - 0.14);
  applyTransform();
});

document.getElementById("resetMapBtn").addEventListener("click", () => {
  mapState = {
    scale: 1.16,
    tx: 0,
    ty: 10
  };
  applyTransform();
});

document.querySelectorAll(".nav[data-topic]").forEach(button => {
  button.addEventListener("click", () => {
    setTopic(button.dataset.topic);
  });
});

const topicSelectElement = document.getElementById("topicSelect");
if (topicSelectElement) {
  topicSelectElement.addEventListener("change", (event) => {
    setTopic(event.target.value);
  });
}

document.getElementById("quizBtn").addEventListener("click", () => {
  alert("Soru aklımızda duruyor ortak. Bunu sonra ekleyeceğiz.");
});

document.querySelectorAll(".bottomCards button").forEach(button => {
  button.addEventListener("click", () => {
    alert("Bu alt başlığı sonraki adımda temiz harita üzerinde konu katmanı olarak açacağız.");
  });
});

initTurkeyMap();


applyTopicMode("İklim");

// 417 hayvancilik entegrasyonu

// 418.0: KPSS hayvancılık son rötuşu - harita emojileri + şehir/bölge kartları.
(function enrichLivestockForKpss() {
  const livestockEmojiPatch = {
    "Marmara": {
      "Balıkesir": ["🫒", "🌻", "🐔"],
      "Bursa": ["🍑", "🫒", "🧀"],
      "Sakarya": ["🌽", "🥬", "🐔"],
      "Çanakkale": ["🫒", "🍅", "🐟"]
    },
    "Ege": {
      "Muğla": ["🫒", "🍊", "🐝"],
      "Manisa": ["🍇", "🫒", "🐔"],
      "İzmir": ["🫒", "🍇", "🧀"],
      "Afyonkarahisar": ["🌾", "🥔", "🧀"]
    },
    "Akdeniz": {
      "Burdur": ["🌹", "🌾", "🐄"],
      "Isparta": ["🌹", "🍎", "🐄"],
      "Kahramanmaraş": ["🌶️", "🌾", "🐑"],
      "Antalya": ["🍊", "🍌", "🐝"]
    },
    "İç Anadolu": {
      "Konya": ["🌾", "🍬", "🐑"],
      "Sivas": ["🌾", "🐄", "🐑"],
      "Kayseri": ["🌾", "🌻", "🐄"],
      "Ankara": ["🌾", "🌻", "🐑"],
      "Yozgat": ["🌾", "🌻", "🐑"]
    },
    "Karadeniz": {
      "Ordu": ["🌰", "🌽", "🐝"],
      "Rize": ["🍵", "🌽", "🐝"],
      "Artvin": ["🍵", "🌰", "🐝"],
      "Trabzon": ["🍵", "🌰", "🐟"],
      "Samsun": ["🌿", "🌽", "🐟"],
      "Bolu": ["🌾", "🍎", "🐔"]
    },
    "Doğu Anadolu": {
      "Erzurum": ["🌾", "🐄", "🧀"],
      "Kars": ["🐄", "🧀", "🌾"],
      "Ardahan": ["🐄", "🧀", "🌾"],
      "Ağrı": ["🌾", "🐄", "🐑"],
      "Muş": ["🌾", "🐄", "🐑"],
      "Van": ["🌾", "🐑", "🐄"],
      "Bingöl": ["🐄", "🌾", "🐝"],
      "Hakkari": ["🐄", "🐑", "🌾"]
    },
    "Güneydoğu": {
      "Şanlıurfa": ["☁️", "🌾", "🐑"],
      "Diyarbakır": ["🌾", "☁️", "🐑"],
      "Mardin": ["🌾", "🫘", "🐑"],
      "Siirt": ["🥜", "🍇", "🐑"],
      "Şırnak": ["🌾", "🫘", "🐑"],
      "Batman": ["🌾", "☁️", "🐑"]
    }
  };

  const livestockInfoPatch = {
    "Balıkesir": "🐔 Kümes hayvancılığı ve süt ürünleri öne çıkar.",
    "Bursa": "🧀 Süt ve süt ürünleri üretimi gelişmiştir.",
    "Sakarya": "🐔 Kümes hayvancılığı yapılır.",
    "Çanakkale": "🐟 Balıkçılık yapılır.",
    "Muğla": "🐝 Arıcılık KPSS'de öne çıkar.",
    "Manisa": "🐔 Kümes hayvancılığı yapılır.",
    "İzmir": "🧀 Süt ve süt ürünleri üretimi gelişmiştir.",
    "Afyonkarahisar": "🧀 Mandıracılık ve süt ürünleri öne çıkar.",
    "Burdur": "🐄 Büyükbaş hayvancılık ve süt üretimi görülür.",
    "Isparta": "🐄 Büyükbaş hayvancılık yapılır.",
    "Kahramanmaraş": "🐑 Küçükbaş hayvancılık görülür.",
    "Antalya": "🐝 Arıcılık yapılır.",
    "Konya": "🐑 Küçükbaş hayvancılık yaygındır.",
    "Sivas": "🐑 Küçükbaş hayvancılık da yapılır.",
    "Kayseri": "🐄 Büyükbaş hayvancılık yapılır.",
    "Ankara": "🐑 Küçükbaş hayvancılık görülür.",
    "Yozgat": "🐑 Küçükbaş hayvancılık yapılır.",
    "Ordu": "🐝 Arıcılık öne çıkar.",
    "Rize": "🐝 Arıcılık yapılır.",
    "Artvin": "🐝 Arıcılık gelişmiştir.",
    "Trabzon": "🐟 Balıkçılık yapılır.",
    "Samsun": "🐟 Balıkçılık yapılır.",
    "Bolu": "🐔 Kümes hayvancılığı öne çıkar.",
    "Erzurum": "🧀 Süt ürünleri ve büyükbaş hayvancılık öne çıkar.",
    "Kars": "🐄 Büyükbaş hayvancılık KPSS'de ayırt edicidir.",
    "Ardahan": "🧀 Süt ürünleri ve büyükbaş hayvancılık gelişmiştir.",
    "Ağrı": "🐑 Küçükbaş hayvancılık da görülür.",
    "Muş": "🐑 Küçükbaş hayvancılık da yapılır.",
    "Van": "🐑 Küçükbaş hayvancılık yaygındır.",
    "Bingöl": "🐝 Arıcılık ve hayvancılık yapılır.",
    "Hakkari": "🐑 Küçükbaş hayvancılık önemlidir.",
    "Şanlıurfa": "🐑 Küçükbaş hayvancılık yaygındır.",
    "Diyarbakır": "🐑 Küçükbaş hayvancılık yapılır.",
    "Mardin": "🐑 Küçükbaş hayvancılık görülür.",
    "Siirt": "🐑 Küçükbaş hayvancılık yapılır.",
    "Şırnak": "🐑 Küçükbaş hayvancılık önemlidir.",
    "Batman": "🐑 Küçükbaş hayvancılık görülür."
  };

  const regionalLivestockPatch = {
    "Marmara": "Balıkesir, Bursa ve Sakarya çevresinde kümes hayvancılığı ile süt ürünleri; Çanakkale'de balıkçılık öne çıkar.",
    "Ege": "Muğla arıcılık; Manisa kümes hayvancılığı; Afyonkarahisar ve İzmir çevresi mandıracılık-süt ürünleriyle KPSS'de hatırlanır.",
    "Akdeniz": "Göller Yöresi'nde büyükbaş hayvancılık, Toros çevresinde küçükbaş hayvancılık ve Antalya-Muğla hattında arıcılık görülür.",
    "İç Anadolu": "Bozkır alanları küçükbaş hayvancılığı destekler; Konya, Ankara, Sivas ve Yozgat çevresi bu açıdan öne çıkar.",
    "Karadeniz": "Ordu, Rize ve Artvin arıcılık; Trabzon ve Samsun balıkçılık; Bolu kümes hayvancılığıyla öne çıkar.",
    "Doğu Anadolu": "Erzurum-Kars-Ardahan hattı büyükbaş hayvancılık ve süt ürünleriyle; Van, Ağrı, Muş ve Hakkari küçükbaş hayvancılıkla öne çıkar.",
    "Güneydoğu": "Şanlıurfa, Diyarbakır, Mardin, Siirt, Şırnak ve Batman çevresinde küçükbaş hayvancılık yaygındır."
  };

  Object.keys(livestockEmojiPatch).forEach(region => {
    const productMap = agricultureProductsByRegion[region];
    if (!productMap) return;
    Object.keys(livestockEmojiPatch[region]).forEach(city => {
      productMap[city] = livestockEmojiPatch[region][city];
    });
  });

  Object.keys(agricultureInfoByRegion).forEach(region => {
    const infoMap = agricultureInfoByRegion[region];
    if (!infoMap) return;
    Object.keys(infoMap).forEach(city => {
      const extra = livestockInfoPatch[city];
      if (!extra) return;
      if (!Array.isArray(infoMap[city].products)) infoMap[city].products = [];
      if (!infoMap[city].products.includes(extra)) infoMap[city].products.push(extra);
    });
  });

  Object.keys(regionalLivestockPatch).forEach(region => {
    const textMap = agricultureRegionalTextByRegion[region];
    if (!textMap) return;
    Object.keys(textMap).forEach(zone => {
      if (!Array.isArray(textMap[zone])) return;
      if (!textMap[zone].includes(regionalLivestockPatch[region])) {
        textMap[zone] = [...textMap[zone], regionalLivestockPatch[region]];
      }
    });
  });
})();
