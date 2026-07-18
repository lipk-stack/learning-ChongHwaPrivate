import { makeSubject, type TopicSeed } from './factory';

const sources = ['chkl-junior-one-curriculum', 'chkl-dual-track'];

const topic = (
  id: string,
  title: string,
  summary: string,
  points: string[],
  terms: TopicSeed['terms'] = [],
  example?: string,
  activity: TopicSeed['activity'] = 'story',
): TopicSeed => ({ id, title, summary, points, terms, example, activity });

export const juniorHumanitiesSubjects = [
  makeSubject({
    id: 'j1-history-zh',
    name: '历史',
    shortName: '史',
    englishName: 'History (Chinese track)',
    stage: 'junior-one',
    language: 'zh',
    answerLanguage: '统考以华文作答',
    accent: '#9b5c32',
    description: '从历史证据出发，理解文明、宗教、国家与文化遗产如何形成。',
    officialScope: ['历史和历史学习', '人类文明起源与四大古文明', '世界三大宗教', '15至17世纪马来半岛王国', '中国近代以前政治与文化', '欧洲近代以前政治与文化'],
    sourceIds: sources,
    modules: [
      {
        id: 'j1-history-foundations',
        title: '历史如何被认识',
        description: '区分事实、证据和解释，并建立时间与因果思维。',
        topics: [
          topic('j1-history-method', '历史不是一串年份', '历史研究通过史料回答关于过去的问题，不同史料需要比较来源、目的与限制。', ['区分一手史料与二手史料。', '评价作者、时间、目的和受众。', '用多项证据交叉验证。'], [['一手史料', '研究时期直接产生的材料'], ['二手史料', '后来研究者依据史料作出的叙述']], '一封商人家书能反映个人经验，却不能单独代表整个社会。', 'puzzle'),
          topic('j1-history-civilisations', '河流与早期文明', '稳定水源、农业剩余、分工和治理推动城市与古文明形成，但环境并非唯一原因。', ['比较四大古文明的河流环境。', '连接农业剩余、人口增长、分工和国家形成。'], [['文明', '具有城市、制度、分工与文化积累的复杂社会'], ['农业剩余', '超过即时需要的粮食产量']], '尼罗河周期泛滥有利农业，但组织灌溉和治理同样重要。', 'story'),
        ],
      },
      {
        id: 'j1-history-worlds',
        title: '信仰、国家与文化遗产',
        description: '比较制度如何回应时代条件，并留下长期影响。',
        topics: [
          topic('j1-history-religions', '三大宗教与历史社会', '佛教、基督教和伊斯兰教在不同历史背景中发展，并通过贸易、迁徙、教育与政权传播。', ['尊重地区与教派差异。', '分析传播路线与社会网络。'], [['宗教传播', '信仰跨地区扩展的过程'], ['文化交流', '群体接触后知识与习俗互相影响']], '海上贸易不只交换商品，也让语言、信仰和技术流动。', 'story'),
          topic('j1-history-malay-kingdoms', '15至17世纪马来半岛王国', '马六甲等王国利用海峡位置、港口制度和区域贸易建立影响力，并面对欧洲势力竞争。', ['解释地理位置与港口发展的关系。', '从贸易、外交和军事分析王国兴衰。'], [['海峡', '连接海域的狭长水道'], ['港口王国', '以海上贸易和港口网络为重要基础的政权']], '马六甲海峡连接印度洋与南中国海，是区域贸易关键通道。', 'story'),
          topic('j1-history-china', '中国近代以前的政治与文化', '中国历代政治制度在中央集权、官僚选拔和地方治理之间调整，并留下文字、思想、科技与艺术遗产。', ['用时间线比较制度变化。', '区别政治制度与文化成就的证据。'], [['中央集权', '权力集中于中央政府的治理方式'], ['科举', '通过考试选拔官员的制度']], '科举扩大读书人进入官僚体系的途径，但机会仍受教育资源影响。', 'puzzle'),
          topic('j1-history-europe', '欧洲近代以前的政治与文化', '古典传统、封建关系、宗教组织、城市贸易和文艺复兴共同塑造欧洲长期变化。', ['按时期比较权力结构。', '分析城市与贸易如何带来新群体和思想。'], [['封建制度', '以土地、效忠和义务连接权力的制度'], ['文艺复兴', '重新关注古典知识并推动人文与艺术发展的时期']], '历史变化通常由经济、制度、思想和技术共同作用。', 'sort'),
        ],
      },
    ],
  }),
  makeSubject({
    id: 'j1-sejarah',
    name: 'Sejarah',
    shortName: 'SJ',
    englishName: 'Sejarah (Government track)',
    stage: 'junior-one',
    language: 'ms',
    answerLanguage: 'Jawab dalam Bahasa Melayu',
    accent: '#a86f3c',
    description: 'Tema Sejarah Kita dan Dunia dengan kemahiran sumber, kronologi dan kajian kes.',
    officialScope: ['Pengenalan Ilmu Sejarah', 'Zaman Air Batu', 'Zaman Prasejarah', 'Tamadun Dunia dan sumbangannya', 'Kajian kes'],
    sourceIds: sources,
    modules: [
      {
        id: 'j1-sejarah-kita-dunia',
        title: 'Sejarah Kita dan Dunia',
        description: 'Fahami perubahan masyarakat melalui bukti dan kronologi.',
        topics: [
          topic('j1-sejarah-ilmu', 'Pengenalan Ilmu Sejarah', 'Sejarah ialah kajian tentang perubahan dan kesinambungan masa lalu berdasarkan sumber yang dinilai secara kritis.', ['Bezakan sumber primer dan sekunder.', 'Susun peristiwa mengikut kronologi.', 'Jelaskan kepentingan tafsiran yang disokong bukti.'], [['kronologi', 'susunan peristiwa mengikut masa'], ['tafsiran', 'penjelasan terhadap bukti sejarah']], 'Artifak memberi bukti material, manakala tradisi lisan perlu dibandingkan dengan sumber lain.', 'puzzle'),
          topic('j1-sejarah-ais', 'Zaman Air Batu', 'Perubahan suhu dan paras laut mengubah bentuk muka bumi, laluan migrasi, tumbuhan dan haiwan.', ['Hubungkan perubahan iklim dengan paras laut.', 'Terangkan kesan terhadap Asia Tenggara.'], [['glasier', 'jisim ais besar yang bergerak perlahan'], ['paras laut', 'ketinggian purata permukaan laut']], 'Apabila banyak air tersimpan sebagai ais, paras laut menurun dan kawasan daratan bertambah.', 'story'),
          topic('j1-sejarah-prasejarah', 'Zaman Prasejarah', 'Peralatan, petempatan dan cara mendapatkan makanan menunjukkan perubahan daripada pemburu-pengumpul kepada komuniti pertanian.', ['Bandingkan Paleolitik, Mesolitik, Neolitik dan Zaman Logam.', 'Gunakan artifak untuk membuat inferens.'], [['artifak', 'objek buatan manusia daripada masa lalu'], ['petempatan', 'tempat komuniti tinggal']], 'Pertanian tetap membolehkan penyimpanan makanan, petempatan lebih kekal dan pembahagian kerja.', 'story'),
          topic('j1-sejarah-tamadun', 'Tamadun Dunia dan Sumbangannya', 'Tamadun berkembang melalui pertanian, organisasi politik, teknologi, tulisan dan pertukaran budaya.', ['Kenal pasti ciri tamadun.', 'Nilai sumbangan tanpa menganggap satu tamadun berkembang sendirian.'], [['tamadun', 'masyarakat kompleks dengan institusi dan budaya'], ['sumbangan', 'idea atau pencapaian yang memberi kesan berpanjangan']], 'Sistem tulisan membantu pentadbiran, perdagangan dan pemeliharaan ilmu.', 'match'),
          topic('j1-sejarah-kajian-kes', 'Membina Kajian Kes', 'Kajian kes bermula dengan persoalan, mengumpul sumber, menganalisis bukti dan membentangkan dapatan dengan rujukan.', ['Tulis objektif dan persoalan kajian yang jelas.', 'Catat sumber dan bezakan bukti daripada pendapat.'], [['dapatan', 'hasil yang diperoleh daripada kajian'], ['rujukan', 'maklumat tentang sumber yang digunakan']], 'Soalan “Bagaimanakah sungai mempengaruhi petempatan awal?” lebih boleh dikaji daripada “Ceritakan semua sejarah sungai.”', 'create'),
        ],
      },
    ],
  }),
  makeSubject({
    id: 'j1-geography-zh',
    name: '地理',
    shortName: '地',
    englishName: 'Geography (Chinese track)',
    stage: 'junior-one',
    language: 'zh',
    answerLanguage: '统考以华文作答',
    accent: '#3e8f63',
    description: '从地图技能进入马来西亚自然环境、人口聚落、交通与产业。',
    officialScope: ['地图与位置', '马来西亚地形气候生态', '人口聚落交通', '第一、第二与第三级产业'],
    sourceIds: sources,
    modules: [
      {
        id: 'j1-geography-malaysia',
        title: '在地图上理解马来西亚',
        description: '把空间位置、自然过程与人类活动连接起来。',
        topics: [
          topic('j1-geo-map', '地图是空间语言', '比例尺、方向、图例、等高线和坐标让我们从平面图判断距离、位置与地形。', ['使用比例尺换算实际距离。', '以等高线疏密判断坡度。', '用方位与坐标准确描述位置。'], [['比例尺', '图上距离与实际距离的比'], ['等高线', '连接海拔相同地点的线']], '等高线越密，单位水平距离内高度变化越大，坡度越陡。', 'puzzle'),
          topic('j1-geo-physical', '地形、气候与生态', '赤道位置、季风、海洋和地形共同影响马来西亚的高温多雨气候与生态分布。', ['解释季风带来的降雨差异。', '连接地形、河流、土壤与植被。'], [['季风', '随季节改变方向的大规模风系'], ['生态系统', '生物与非生物环境组成的相互作用系统']], '迎风坡空气抬升冷却，通常比背风坡有更多地形雨。', 'story'),
          topic('j1-geo-population', '人口、聚落与交通', '人口分布受地形、工作、交通、服务和历史影响，聚落与交通网络也互相塑造。', ['阅读人口密度图。', '比较城市与乡村聚落功能。', '评价交通发展的利弊。'], [['人口密度', '单位面积内的人口数量'], ['聚落', '人们居住和进行活动的地方']], '交通节点往往吸引商业和就业，进一步推动聚落成长。', 'story'),
          topic('j1-geo-economy', '三大产业如何连接', '第一产业取得资源，第二产业加工制造，第三级产业提供服务，供应链把三者连接。', ['正确分类产业活动。', '追踪产品从资源到消费者的流程。', '分析经济活动对环境和社区的影响。'], [['第一产业', '直接获取自然资源的活动'], ['第二产业', '加工和制造活动'], ['第三级产业', '提供服务的活动']], '油棕种植属第一产业，食用油制造属第二产业，运输与销售属第三级产业。', 'sort'),
        ],
      },
    ],
  }),
  makeSubject({
    id: 'j1-geografi',
    name: 'Geografi',
    shortName: 'GEO',
    englishName: 'Geografi (Government track)',
    stage: 'junior-one',
    language: 'ms',
    answerLanguage: 'Jawab dalam Bahasa Melayu',
    accent: '#4c976d',
    description: 'Kemahiran geografi, bumi, Malaysia, Asia Tenggara, sumber air dan sisa domestik.',
    officialScope: ['Arah, kedudukan dan lakaran peta', 'Bumi, bentuk muka bumi dan saliran Malaysia', 'Penduduk dan petempatan Malaysia', 'Bentuk muka bumi, saliran, penduduk dan petempatan Asia Tenggara', 'Sumber air dan sisa domestik'],
    sourceIds: sources,
    modules: [
      {
        id: 'j1-geografi-asas',
        title: 'Kemahiran dan ruang geografi',
        description: 'Gunakan peta dan data untuk menerangkan pola ruang.',
        topics: [
          topic('j1-geografi-peta', 'Arah, kedudukan dan lakaran peta', 'Peta lakar yang baik menggunakan tajuk, arah utara, simbol, petunjuk dan susunan ruang yang jelas.', ['Tentukan arah mata angin dan bearing asas.', 'Gunakan simbol yang konsisten dan petunjuk.'], [['petunjuk', 'penerangan bagi simbol pada peta'], ['bearing', 'arah dalam darjah dari utara']], 'Timur berada pada bearing 090° dan selatan pada 180°.', 'create'),
          topic('j1-geografi-bumi', 'Bumi, bentuk muka bumi dan saliran', 'Proses dalaman dan luaran membentuk tanah tinggi, tanah pamah, pinggir laut dan sistem sungai.', ['Kenal pasti bentuk muka bumi utama Malaysia.', 'Terangkan fungsi hulu, tengah dan hilir sungai.'], [['saliran', 'sistem aliran air di sesuatu kawasan'], ['lembangan sungai', 'kawasan yang mengalirkan air ke sungai utama']], 'Sungai biasanya menghakis di hulu, mengangkut di tengah dan memendap lebih banyak di hilir.', 'sort'),
          topic('j1-geografi-penduduk', 'Penduduk dan petempatan Malaysia', 'Taburan penduduk tidak sekata kerana peluang ekonomi, kemudahan, sejarah, bentuk muka bumi dan jaringan pengangkutan.', ['Bezakan taburan padat, sederhana dan jarang.', 'Hubungkan fungsi petempatan dengan kemudahan.'], [['taburan penduduk', 'pola penyebaran penduduk'], ['petempatan bandar', 'petempatan dengan fungsi dan kepadatan bandar']], 'Kawasan bandar utama padat kerana tumpuan pekerjaan, pendidikan dan pengangkutan.', 'story'),
          topic('j1-geografi-asean', 'Asia Tenggara: persamaan dan perbezaan', 'Asia Tenggara berkongsi iklim tropika tetapi mempunyai bentuk muka bumi, penduduk dan petempatan yang pelbagai.', ['Bandingkan tanah besar dengan kepulauan.', 'Gunakan peta untuk menjelaskan lokasi petempatan.'], [['tanah besar', 'kawasan daratan utama yang bersambung'], ['kepulauan', 'kumpulan pulau dalam satu wilayah']], 'Delta sungai yang subur menyokong petempatan padat di beberapa bahagian tanah besar Asia Tenggara.', 'puzzle'),
          topic('j1-geografi-water-waste', 'Sumber air dan sisa domestik', 'Air bersih memerlukan pengurusan kawasan tadahan, rawatan, penggunaan berhemah dan kawalan pencemaran; sisa perlu dikurangkan dari punca.', ['Terangkan rantaian bekalan air bersih.', 'Gunakan hierarki kurangkan, guna semula dan kitar semula.'], [['kawasan tadahan', 'kawasan mengumpul air ke sungai atau takungan'], ['sisa domestik', 'buangan daripada aktiviti rumah tangga']], 'Mengasingkan sisa membantu kitar semula, tetapi mengurangkan pembelian berlebihan mencegah sisa lebih awal.', 'story'),
        ],
      },
    ],
  }),
];

