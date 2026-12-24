import type { FactionInfo, PlayableFactionId } from '../../types/game';

export const FACTIONS: Record<PlayableFactionId, FactionInfo> = {
  northern_realms: {
    id: 'northern_realms',
    nameZh: '北方领域',
    nameEn: 'Northern Realms',
    mottoZh: '铁骑攻城，连携制胜',
    color: '#1e3a5f',
    accentColor: '#5fa8ff',
    passiveTitleZh: '胜局抽牌',
    passiveDescZh: '每当你赢得一个小局，自动从牌组额外抽取 1 张牌，滚雪球式扩大手牌优势。',
    introZh:
      '北方领域是最适合零基础新手入门的经典阵营。它拥有强大的攻城机械、易于理解的「紧密连携」翻倍组合，以及 3 张低战力优质间谍牌，能让你非常直观地体会昆特牌「手牌资源 + 爆发得分」的核心乐趣。',
    playstyleZh: '用间谍拉开手牌差，利用紧密连携（投石机、猎龙人、蓝衣铁卫）配合号角或攻城大师领袖打出爆炸单排点数。',
    prosZh: [
      '拥有 3 张低战力间谍（塔勒、迪科斯彻、斯坦尼斯），极易建立手牌优势',
      '紧密连携卡牌密集，单排爆发极高且容易理解',
      '赢得一局后免费抽 1 张牌，进一步放大优势',
      '攻城排火力强劲，规则直观适合新手',
    ],
    consZh: [
      '高爆发连携排容易成为对手「灼烧」和「倾盆大雨」的头号目标',
      '普通医生卡较少（仅褐旗营医生，常需配合中立叶奈法）',
    ],
    beginnerRating: 5,
    recommendedForBeginners: true,
    recommendedCardIds: [
      'nr_thaler',
      'nr_dijkstra',
      'nr_catapult',
      'nr_blue_stripes',
      'nr_dragon_hunter',
      'nr_dun_banner_medic',
    ],
    recommendedCombosZh: [
      {
        title: '攻城双投石机 + 攻城大师',
        cards: ['投石机 ×2', '弗尔泰斯特·攻城大师'],
        explain: '2 张投石机触发紧密连携各变 16 点，再开领袖号角翻倍至各 32 点，合计高达 64 点！',
      },
      {
        title: '间谍三件套控牌差',
        cards: ['塔勒', '西吉斯蒙德·迪科斯彻', '斯坦尼斯王子'],
        explain: '低成本换取大量额外手牌，哪怕第一局战略性过牌，后两局也能靠手牌碾压对手。',
      },
      {
        title: '三猎龙人远程爆发',
        cards: ['克林菲德掠夺者猎龙人 ×3'],
        explain: '三张齐聚远程排触发 ×3 紧密连携，每张 15 点合计 45 点，但需小心灼烧与浓雾。',
      },
    ],
    starterDeckId: 'preset_northern_realms_starter',
  },
  nilfgaard: {
    id: 'nilfgaard',
    nameZh: '尼弗迦德帝国',
    nameEn: 'Nilfgaardian Empire',
    mottoZh: '情报碾压，秩序铁幕',
    color: '#2d2618',
    accentColor: '#d9a441',
    passiveTitleZh: '平局获胜',
    passiveDescZh: '只要小局结束时双方战力打平，尼弗迦德帝国直接判定获胜（内战除外）。',
    introZh:
      '尼弗迦德帝国以极强的控制力、高战力单体英雄、密集的间谍网和丰富的医生复活手段闻名。配合「平局即胜」的阵营被动，尼弗迦德非常擅长打信息战和拉锯消耗战。',
    playstyleZh: '用大量间谍和医生循环榨干牌库资源，迫使对手在分数追平压力下多交手牌。',
    prosZh: [
      '平局判胜带来巨大的防守与逼牌心理优势',
      '拥有全游戏最丰富的复活医生（含英雄门诺·库霍恩）',
      '单体高战力单位多（10点黑衣弓箭手、10点重型火蝎炮）',
    ],
    consZh: [
      '间谍战力普遍偏高（7~9点），送给对手的点数较高，需谨慎控分',
      '缺少大范围集结铺场，非常考验局势判断与复活时机',
    ],
    beginnerRating: 4,
    recommendedForBeginners: false,
    recommendedCardIds: [
      'ng_vattier',
      'ng_shilard',
      'ng_menno',
      'ng_black_archer',
      'ng_impera_brigade',
      'ng_etolian_archer',
    ],
    recommendedCombosZh: [
      {
        title: '医生 + 敌方弃牌循环',
        cards: ['艾托利亚辅助弓箭手', '门诺·库霍恩', '恩希尔·冷酷无情'],
        explain: '第二、三局不断复活墓地中的高战力单位或对手送来的间谍，打满手牌价值。',
      },
      {
        title: '近卫军旅连携阵',
        cards: ['近卫军旅 ×4', '指挥官号角'],
        explain: '3~4 张近卫军旅齐聚近战排，单卡战力成倍攀升，但注意防严寒。',
      },
    ],
    starterDeckId: 'preset_nilfgaard_starter',
  },
  monsters: {
    id: 'monsters',
    nameZh: '怪兽',
    nameEn: 'Monsters',
    mottoZh: '潮涌吞噬，寒雾蔽日',
    color: '#3f1515',
    accentColor: '#e05252',
    passiveTitleZh: '战场留存',
    passiveDescZh: '每小局结束清理战场时，随机保留 1 张己方非英雄单位留在下一局战场上。',
    introZh:
      '怪兽阵营以恐怖的「集结」铺场能力著称——打出一张老巫妪或吸血鬼，瞬间拉出整组同伴！配合小局结束留怪的被动，怪兽常能在前两局制造巨大的点数压迫。',
    playstyleZh: '用集结卡牌瞬间铺满近战排建立高分威慑，配合天气削弱对手远程/攻城排。',
    prosZh: [
      '集结铺场爆发极快，一回合可甩出 18~21 点战力',
      '每局自动留 1 个非英雄单位到下一局，自带起手优势',
      '规则爽快，单局点数压迫感强',
    ],
    consZh: [
      '极度害怕「刺骨严寒」天气，近战大军容易瞬间归 1',
      '没有阵营间谍和医生，手牌续航高度依赖换牌技巧（切忌把手牌抽满同组集结卡）',
    ],
    beginnerRating: 3,
    recommendedForBeginners: false,
    recommendedCardIds: [
      'mo_crone_brewess',
      'mo_vampire_katakan',
      'mo_arachas_behemoth',
      'mo_kayran',
      'mo_draug',
      'mo_imlerith',
    ],
    recommendedCombosZh: [
      {
        title: '老巫妪三姐妹齐聚',
        cards: ['老巫妪：煮婆', '织婆', '呢喃婆'],
        explain: '开局换牌时只保留 1 张在手，打出 1 张直接从牌组召唤其余 2 张，一卡打出 18 点！',
      },
      {
        title: '狂猎领袖 + 吸血鬼群',
        cards: ['吸血鬼：卡塔卡恩', '艾瑞汀·死亡使者'],
        explain: '打出吸血鬼拉出同伴铺满近战排，再开启艾瑞汀领袖技能让全排近战翻倍。',
      },
    ],
    starterDeckId: 'preset_monsters_starter',
  },
  scoiatael: {
    id: 'scoiatael',
    nameZh: '松鼠党',
    nameEn: "Scoia'tael",
    mottoZh: '林间伏击，灵动克敌',
    color: '#1b3b24',
    accentColor: '#56c271',
    passiveTitleZh: '先手抉择',
    passiveDescZh: '整场比赛开始时，你可以自由决定由己方还是对手先出第一张牌（内战除外）。',
    introZh:
      '松鼠党是由精灵与矮人组成的游击阵营，拥有大量可自由切换近战/远程排的「敏捷」单位与多张医生卡。能主动让对手先手出牌，让你始终掌握后手反制天气与灼烧的主动权。',
    playstyleZh: '开局常主动让对手先手以抢占后手信息优势，用敏捷单位躲避敌方天气，用医生与集结稳步控场。',
    prosZh: [
      '开局决定先后手，让对手先手相当于天然掌握后手反制权',
      '大量敏捷卡能根据战场天气灵活躲到安全排',
      '拥有 3 张黑精灵治疗师，复活续航极强',
    ],
    consZh: [
      '没有阵营间谍和紧密连携，爆发上限略逊于北方和尼弗迦德',
      '单位单卡基础战力中等，更考验玩家排兵布阵与时机判断',
    ],
    beginnerRating: 3,
    recommendedForBeginners: false,
    recommendedCardIds: [
      'sc_milva',
      'sc_isengrim',
      'sc_havekar_healer',
      'sc_havekar_smuggler',
      'sc_dol_blathanna_scout',
      'sc_schirru',
    ],
    recommendedCombosZh: [
      {
        title: '后手避天战术',
        cards: ['百花谷侦察兵', '维里赫德旅老兵', '巴克莱·艾尔斯'],
        explain: '先让对手放天气，再把敏捷单位精准下到未受天气影响的战斗排。',
      },
      {
        title: '远程双核爆发',
        cards: ['米尔瓦', '法兰西斯卡·绝代佳人', '黑精灵治疗师'],
        explain: '米尔瓦为整排远程加士气，再开法兰西斯卡翻倍，稳健拿分。',
      },
    ],
    starterDeckId: 'preset_scoiatael_starter',
  },
  skellige: {
    id: 'skellige',
    nameZh: '史凯利格群岛',
    nameEn: 'Skellige',
    mottoZh: '风暴淬炼，决胜终局',
    color: '#2c1e4a',
    accentColor: '#a87dff',
    passiveTitleZh: '终局英灵',
    passiveDescZh: '进入第 3 小局时，自动从己方弃牌堆随机复活 2 张非英雄单位直接上场！',
    introZh:
      '源自《血与酒》资料片的经典阵营。史凯利格擅长越战越勇：前两局可以大胆消耗、堆砌强力单位进入弃牌堆，到了第 3 小局被动自动拉回 2 名英灵瞬间奠定胜局！',
    playstyleZh: '前两局积极交战积累墓地资源，利用凯瑞丝召唤女盾卫和战船连携，第 3 局靠被动和医生一波收割。',
    prosZh: [
      '第 3 小局开局白赚 2 张墓地单位，终局统治力极强',
      '凯瑞丝可直接集结全部德拉蒙女盾卫并触发紧密连携',
      '布兰王领袖能大幅削弱天气伤害',
    ],
    consZh: [
      '如果前两局连输 0:2 根本进不到第 3 局，被动就完全无法触发',
      '没有阵营间谍，需要精准规划第 1/2 局的输赢节奏',
    ],
    beginnerRating: 3,
    recommendedForBeginners: false,
    recommendedCardIds: [
      'sk_cerys',
      'sk_shieldmaiden',
      'sk_ancraite_warrior',
      'sk_war_longship',
      'sk_birna_bran',
      'sk_olaf',
    ],
    recommendedCombosZh: [
      {
        title: '凯瑞丝 + 女盾卫军团',
        cards: ['凯瑞丝', '德拉蒙家族女盾卫 ×3'],
        explain: '打出英雄凯瑞丝(10点)，瞬间拉出 3 张女盾卫触发 ×3 紧密连携(12×3=36点)，单回合狂揽 46 点！',
      },
      {
        title: '强力墓地 + 第 3 局被动',
        cards: ['奥拉夫', '奎特家族战士', '战船'],
        explain: '前两局确保至少赢一局并把高战力非英雄送进墓地，第 3 局开局直接天降奇兵。',
      },
    ],
    starterDeckId: 'preset_skellige_starter',
  },
};

export const FACTION_LIST: FactionInfo[] = [
  FACTIONS.northern_realms,
  FACTIONS.nilfgaard,
  FACTIONS.monsters,
  FACTIONS.scoiatael,
  FACTIONS.skellige,
];
