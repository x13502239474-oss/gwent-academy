import type { LessonDefinition } from '../../types/learning';

export const LESSONS: LessonDefinition[] = [
  // ================= STAGE 1: BASICS (6 Lessons) =================
  {
    id: 'lesson_01_what_is_gwent',
    order: 1,
    stage: 'stage1_basics',
    stageTitleZh: '第一阶段 · 认识昆特牌',
    titleZh: '第 1 课：昆特牌到底是什么游戏？',
    subtitleZh: '三局两胜、比拼战力，但绝不是每局都要拼命赢！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '小局（Round）', explain: '一场昆特牌最多打 3 个小局，先赢 2 个小局的人赢得整场比赛。' },
      { term: '战力（Strength）', explain: '每张单位卡左上角的数字，战场所有单位战力相加就是你的本局总分。' },
      { term: '生命宝石（Gems）', explain: '每人开局有 2 颗红宝石，输掉一个小局熄灭 1 颗，2 颗全灭即败。' },
    ],
    sections: [
      {
        headingZh: '两支军队的统帅对决',
        bodyZh:
          '昆特牌没有复杂的法力值，也没有血条打脸。你和对手各自率领一套牌组，轮流往战场上派遣部队（卡牌），谁在本小局结束时的「总战力」更高，谁就赢得这一小局。',
        bulletPointsZh: [
          '开局双方各从牌组抽 10 张手牌，整场对局原则上不再自动补满 10 张！',
          '采用三局两胜制：双方各有 2 颗生命宝石，先赢 2 个小局即获胜。',
          '关键思维：既然 10 张牌要撑完 2~3 个小局，你完全可以主动放弃某一小局来省下强牌，赢下另外两局！',
        ],
        diagramType: 'round_gems',
      },
    ],
    showcaseCardIds: ['nr_ves', 'nr_trebuchet', 'neu_geralt'],
    interactiveDemo: {
      type: 'play_unit',
      instructionZh: '试试看！点击手中「巨型投石机（6点）」把它派上战场，看看你的总战力如何反超对手（5点）！',
      setup: {
        playerHand: ['nr_trebuchet'],
        aiBoard: { melee: ['nr_ves'] },
        aiPassed: true,
      },
      goalCheck: 'play_any_card',
      successExplainZh: '太棒了！你打出 6 点巨型投石机，总战力 6 : 5 超过对手，这就是昆特牌得分最直观的方式！',
    },
    quiz: [
      {
        questionZh: '经典昆特牌中，第二小局开始时系统会自动帮你把剩余手牌补满 10 张吗？',
        optionsZh: ['会的，每局都会重新抽满 10 张', '不会！剩余手牌会保留到下一局，不会自动补满', '会随机弃掉所有手牌重抽 5 张'],
        correctIndex: 1,
        explanationZh: '经典版昆特牌最核心的魅力就在这里：手牌是贯通整场三局的有限资源，所以才需要精打细算！',
      },
    ],
  },
  {
    id: 'lesson_02_board_layout',
    order: 2,
    stage: 'stage1_basics',
    stageTitleZh: '第一阶段 · 认识昆特牌',
    titleZh: '第 2 课：认识游戏棋盘',
    subtitleZh: '近战、远程、攻城三排与天气区、领袖、弃牌堆全解析',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '三排战场', explain: '战场分为近战排（剑）、远程排（弓）、攻城排（投石机），敌我对称排列。' },
      { term: '天气区', explain: '位于战场中央左侧，放置严寒、浓雾、大雨等影响双方对应排的天气卡。' },
      { term: '弃牌堆（墓地）', explain: '本局结束或被摧毁的卡牌会进入这里，可供医生复活。' },
    ],
    sections: [
      {
        headingZh: '战场六排一览',
        bodyZh:
          '昆特牌的战桌像真实的古代战场：最靠近前线的是近战排，中间是远程弓箭手与术士，最后方是攻城机械。上方三排属于对手，下方三排属于你。',
        bulletPointsZh: [
          '左侧面板显示双方总分、生命宝石、领袖卡与天气生效区。',
          '右侧边缘显示双方的剩余牌组数量与弃牌堆（可点击查看墓地里的牌）。',
          '最底部是你的手牌区，屏幕顶部是对手的剩余手牌数量提示。',
        ],
        diagramType: 'board',
      },
    ],
    showcaseCardIds: ['nr_blue_stripes', 'nr_dragon_hunter', 'nr_catapult'],
    interactiveDemo: {
      type: 'board_tour',
      instructionZh: '动手体验排位：把手中一张远程单位「戴斯摩（6点）」派到远程排，观察远程排分数与总分同时增加！',
      setup: {
        playerHand: ['nr_dethmold'],
        playerBoard: { melee: ['nr_ves'] },
        aiBoard: { melee: ['mo_fiend'] },
      },
      goalCheck: 'play_any_card',
      successExplainZh: '干得漂亮！戴斯摩自动进入远程排，你近战 5 + 远程 6 = 总分 11 点，清晰直观！',
    },
    quiz: [
      {
        questionZh: '以下哪一排属于最靠后方的机械火力排？',
        optionsZh: ['近战排', '远程排', '攻城排'],
        correctIndex: 2,
        explanationZh: '攻城排专门放置投石机、弩炮、火蝎炮等攻城单位，会受到「倾盆大雨」天气影响。',
      },
    ],
  },
  {
    id: 'lesson_03_card_types',
    order: 3,
    stage: 'stage1_basics',
    stageTitleZh: '第一阶段 · 认识昆特牌',
    titleZh: '第 3 课：认识四类卡牌',
    subtitleZh: '普通单位卡、金色英雄卡、特殊卡与领袖卡怎么区分？',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '普通单位卡', explain: '白色数字战力，可吃号角增益，也会受天气和灼烧影响，可被医生复活。' },
      { term: '英雄卡', explain: '金光闪耀的顶级单位，战力恒定，免疫天气、灼烧、号角、诱饵和医生。' },
      { term: '特殊卡 / 天气卡', explain: '本身没有战力，用于施放天气、灼烧、诱饵、号角等战术效果。' },
      { term: '领袖卡', explain: '独立放在战场左侧，每场比赛可免费发动 1 次强力领袖技能。' },
    ],
    sections: [
      {
        headingZh: '一眼看懂卡面信息',
        bodyZh:
          '每张卡牌上都清晰标注了它的关键信息：左上角是基础战力，下方图标代表它所属的战斗排和特殊能力，边框颜色和阵营徽章代表阵营。点击下方任意展示卡即可查看完整新手说明！',
        bulletPointsZh: [
          '普通单位卡：你的主要得分来源，善于配合连携、士气与号角打出高分。',
          '英雄卡（金边）：如杰洛特（15点），不怕严寒也不怕灼烧，是稳健保底王牌。',
          '特殊卡：虽然是 0 点，但用得好能瞬间逆转 30~50 点分差！',
        ],
      },
    ],
    showcaseCardIds: ['nr_ves', 'neu_geralt', 'sp_commanders_horn', 'leader_foltest_siege_master'],
    interactiveDemo: {
      type: 'card_anatomy',
      instructionZh: '试试打出金色英雄卡「利维亚的杰洛特（15点）」！注意看他在刺骨严寒天气下依然保持 15 点满战力！',
      setup: {
        playerHand: ['neu_geralt'],
        playerBoard: { melee: ['nr_ves'] },
        aiBoard: { melee: ['mo_fiend'] },
        weather: ['biting_frost'],
      },
      goalCheck: 'play_hero',
      successExplainZh: '看到了吗？普通单位薇丝在严寒中变成了 1 点，而英雄杰洛特稳如泰山保持 15 点！',
    },
    quiz: [
      {
        questionZh: '下列哪张卡不会被「刺骨严寒」天气降成 1 点？',
        optionsZh: ['薇丝（普通近战 5 点）', '利维亚的杰洛特（英雄近战 15 点）', '蓝衣铁卫突击队（普通近战 4 点）'],
        correctIndex: 1,
        explanationZh: '英雄卡免疫一切天气效果、灼烧、诱饵，但同时也不吃指挥官号角加成。',
      },
    ],
  },
  {
    id: 'lesson_04_how_to_play',
    order: 4,
    stage: 'stage1_basics',
    stageTitleZh: '第一阶段 · 认识昆特牌',
    titleZh: '第 4 课：如何出牌与轮流行动',
    subtitleZh: '一次行动打一张牌，为什么有些牌不能随便放？',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '轮流行动', explain: '你出一张牌（或开领袖/过牌），然后轮到对手行动，交替进行。' },
      { term: '合法战斗排', explain: '除敏捷单位外，每张单位卡只能放到对应兵种排；诱饵必须指定己方场上非英雄目标。' },
    ],
    sections: [
      {
        headingZh: '出牌的铁律与计算',
        bodyZh:
          '轮到你时，你只能执行三选一：打出一张手牌、发动一次领袖技能、或者选择过牌。绝大部分单位卡都有固定兵种排，点击卡牌后系统会清晰高亮它的合法落位并预览出牌后的比分。',
        bulletPointsZh: [
          '手机端支持点击选中后确认出牌，完全不强制拖拽，防误触更轻松。',
          '如果某张特殊卡当前没有合法目标（例如空场时使用诱饵），系统会直接拦截并说明原因。',
          '出牌后系统立即按经典规则重算单排与总战力。',
        ],
      },
    ],
    showcaseCardIds: ['nr_siegfried', 'nr_keira_metz', 'nr_ballista'],
    interactiveDemo: {
      type: 'play_unit',
      instructionZh: '轮到你了！打出「弩炮（6点）」到攻城排，观察总分如何即时累加！',
      setup: {
        playerHand: ['nr_ballista', 'nr_ves'],
        playerBoard: { ranged: ['nr_keira_metz'] },
        aiBoard: { melee: ['mo_griffin'] },
      },
      goalCheck: 'play_any_card',
      successExplainZh: '完美！选牌 → 看预览 → 确认出牌，你已经完全掌握基本出牌流程！',
    },
    quiz: [
      {
        questionZh: '轮到你行动时，一回合最多可以主动打出几张手牌？',
        optionsZh: ['想打几张打几张', '严格只能打 1 张手牌（除非该牌自身能力如集结/医生额外召唤）', '固定必须打 2 张'],
        correctIndex: 1,
        explanationZh: '每回合只能打 1 张手牌，然后就交出回合权给对手。',
      },
    ],
  },
  {
    id: 'lesson_05_passing',
    order: 5,
    stage: 'stage1_basics',
    stageTitleZh: '第一阶段 · 认识昆特牌',
    titleZh: '第 5 课：什么叫「过牌」（Pass）？',
    subtitleZh: '学会主动放弃一小局，才是真正迈入昆特牌大门的标志！',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '过牌（Pass）', explain: '声明本小局不再继续出牌。本局剩余时间你不能再行动，但所有手牌原封不动带进下一局！' },
      { term: '战略弃局', explain: '看到对手第一局甩出大量强牌且领先很多时，果断过牌把强牌留到后两局反杀。' },
    ],
    sections: [
      {
        headingZh: '过牌绝不等于投降！',
        bodyZh:
          '新手最常犯的错误就是「不甘心输第一局」，结果把 10 张牌全砸在第一局，到了第二、三局手里没牌直接被对手 1 张 5 点小兵轻松赢下！记住：整场比赛只需赢 2 个小局！',
        bulletPointsZh: [
          '当你领先且对手已经过牌：立刻过牌！多打一张都是纯浪费！',
          '当你大幅落后（如 6 : 28）且对手已经多交了牌：果断过牌，带着手牌优势赢下第 2、3 局！',
          '界面中「过牌」和「认输整场」是完全分开的两个按钮，请安心使用过牌。',
        ],
        diagramType: 'card_advantage',
      },
    ],
    showcaseCardIds: ['neu_geralt', 'nr_catapult'],
    interactiveDemo: {
      type: 'pass_decision',
      instructionZh: '实战判断：对手已经过牌（总分 12），而你当前总分 15 已经领先！千万别浪费手里的杰洛特，请点击「过牌」稳赢本小局！',
      setup: {
        playerHand: ['neu_geralt', 'nr_catapult'],
        playerBoard: { melee: ['nr_vernon_roche'], ranged: ['nr_keira_metz'] },
        aiBoard: { melee: ['mo_fiend', 'mo_earth_elemental'] },
        aiPassed: true,
      },
      goalCheck: 'pass_round',
      successExplainZh: '满分决策！对手已过牌无法再加分，你果断过牌既赢下本局，又把 15 点杰洛特和投石机完好留给了下一局！',
    },
    quiz: [
      {
        questionZh: '第 1 小局对手已经过牌，你以 18 : 14 领先，手里还有 5 张牌，此时应该怎么做？',
        optionsZh: ['再打一张英雄卡把比分拉大到 33 : 14', '立刻点击「过牌」，直接赢得本小局并保留全部 5 张手牌', '点击「认输整场比赛」'],
        correctIndex: 1,
        explanationZh: '赢 1 分和赢 100 分拿到的都是 1 个小局胜利，省下来的每一张手牌都是下一局的致胜筹码！',
      },
    ],
  },
  {
    id: 'lesson_06_winning_match',
    order: 6,
    stage: 'stage1_basics',
    stageTitleZh: '第一阶段 · 认识昆特牌',
    titleZh: '第 6 课：如何赢得整场比赛？',
    subtitleZh: '三局两胜、平局判定与五大阵营被动规则',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '平局（Draw）', explain: '普通情况下平局双方各扣 1 颗生命宝石；但尼弗迦德阵营遇到平局直接判胜！' },
      { term: '阵营被动', explain: '五大阵营各自拥有一条独一无二的全局被动能力，是构筑战术的基石。' },
    ],
    sections: [
      {
        headingZh: '小局结算与五大阵营特色',
        bodyZh:
          '当双方都过牌（或无牌可出）时，本小局结算：高分方获胜，低分方熄灭 1 颗生命宝石。随后战场清空（单位进入弃牌堆），双方保留剩余手牌进入下一局，直到一方宝石归零。',
        bulletPointsZh: [
          '北方领域（新手首选）：每赢一小局免费额外抽 1 张牌。',
          '尼弗迦德帝国：小局打平直接判胜。',
          '怪兽：每局结束随机留 1 名非英雄单位在下一局战场上。',
          '松鼠党：开局可自由选择谁先手出牌。',
          '史凯利格群岛：第 3 小局开局自动从墓地复活 2 名非英雄单位。',
        ],
        diagramType: 'round_gems',
      },
    ],
    showcaseCardIds: ['nr_vernon_roche', 'ng_letho', 'mo_draug', 'sc_iorveth', 'sk_cerys'],
    interactiveDemo: {
      type: 'play_unit',
      instructionZh: '演练终局决胜：现在是第 3 小局（双方各剩 1 颗宝石），对手已过牌（10分），打出「弗农·罗契（10点）」配合场上已有单位反超拿下整场胜利！',
      setup: {
        round: 3,
        playerGems: 1,
        aiGems: 1,
        playerHand: ['nr_vernon_roche'],
        playerBoard: { ranged: ['nr_keira_metz'] },
        aiBoard: { melee: ['mo_draug'] },
        aiPassed: true,
      },
      goalCheck: 'play_any_card',
      successExplainZh: '恭喜毕业第一阶段！你以 15 : 10 拿下第 3 局，熄灭了对手最后一颗生命宝石！接下来进入最有趣的特殊卡牌教学！',
    },
    quiz: [
      {
        questionZh: '如果你使用「北方领域」赢得了第 1 小局，进入第 2 小局时会触发什么阵营被动？',
        optionsZh: ['场上保留 1 张单位', '自动从牌组额外抽取 1 张牌', '对手弃掉 1 张牌'],
        correctIndex: 1,
        explanationZh: '北方领域每赢下一小局就能白赚 1 张牌，滚雪球优势极其明显！',
      },
    ],
  },

  // ================= STAGE 2: SPECIAL ABILITIES (15 Interactive Lessons) =================
  {
    id: 'lesson_07_spy',
    order: 7,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 7 课：间谍牌（Spy）——给对手加分为什么反而是神技？',
    subtitleZh: '用 1~5 点小分换 2 张宝贵手牌，昆特牌最核心的资源引擎',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '间谍（Spy）', explain: '打出后放到对手对应排给对方加战力，但自己立刻从牌组抽 2 张牌！' },
    ],
    sections: [
      {
        headingZh: '为什么「资敌」反而血赚？',
        bodyZh:
          '新手第一次看到间谍牌往往满头问号：「为什么把 4 点的迪科斯彻放到对手那边？」答案很简单：你打出 1 张牌、抽回 2 张牌，手牌净赚 +1 张（相对对手拉开 2 张手牌差）！只要两张新牌里随便来一张 10 点英雄或连携组合，就能轻松赚回几十点！',
        bulletPointsZh: [
          '打出间谍的黄金时机：第 1 局开场，或你打算战略放弃的那一小局。',
          '神秘精灵（0点英雄间谍）完全不送分还不怕诱饵，是最强间谍。',
        ],
      },
    ],
    showcaseCardIds: ['nr_dijkstra', 'nr_thaler', 'neu_mysterious_elf'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'spy',
      instructionZh: '亲自试试！打出「西吉斯蒙德·迪科斯彻（4点间谍）」，观察对手近战排 +4 分的同时，你的手牌如何立刻 +2 张！',
      setup: {
        playerHand: ['nr_dijkstra'],
        playerDeck: ['neu_geralt', 'nr_catapult'],
        aiBoard: { melee: ['mo_griffin'] },
      },
      goalCheck: 'play_spy',
      successExplainZh: '看！对手只多了 4 点战力，而你手里瞬间多出了杰洛特和投石机两张王牌！这就是间谍的恐怖价值！',
    },
    quiz: [
      {
        questionZh: '你在第 1 局刚开场打出一张 4 点间谍「迪科斯彻」，对手获得 4 分，你获得了什么？',
        optionsZh: ['什么都没获得', '立刻从牌组抽取 2 张牌，大幅建立手牌优势', '直接赢得本小局'],
        correctIndex: 1,
        explanationZh: '用少量对面点数换取 2 张新牌，是经典昆特牌获胜的第一法宝！',
      },
    ],
    unlocksAbility: 'spy',
  },
  {
    id: 'lesson_08_medic',
    order: 8,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 8 课：医生牌（Medic）——让墓地王牌重返战场',
    subtitleZh: '从弃牌堆复活非英雄单位，甚至能触发连环能力！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '医生（Medic）', explain: '打出时从己方弃牌堆挑选 1 张非英雄单位直接复活上场并触发其能力。' },
    ],
    sections: [
      {
        headingZh: '第 2、3 局的翻盘神器',
        bodyZh:
          '第 1 局打完后，所有普通单位都会进入弃牌堆。此时在第 2 或第 3 局打出医生牌，不仅医生自己提供战力，还能把上一局阵亡的投石机、黑衣弓箭手，甚至对手送你的间谍直接复活！',
        bulletPointsZh: [
          '注意：金色英雄卡不能被医生复活。',
          '切忌在第 1 局弃牌堆为空时急着打出医生！',
        ],
      },
    ],
    showcaseCardIds: ['nr_dun_banner_medic', 'neu_yennefer', 'ng_menno'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'medic',
      instructionZh: '你的弃牌堆里躺着一张「投石机（8点）」！打出「褐旗营医生（5点）」，并从弹出的弃牌堆中复活投石机！',
      setup: {
        round: 2,
        playerHand: ['nr_dun_banner_medic'],
        playerDiscard: ['nr_catapult', 'neu_geralt'],
        aiBoard: { melee: ['mo_fiend', 'mo_griffin'] },
      },
      goalCheck: 'play_medic',
      successExplainZh: '漂亮！医生（5点）+ 复活的投石机（8点）一回合打出 13 点反超对手，且你注意到英雄杰洛特无法被复活！',
    },
    quiz: [
      {
        questionZh: '以下哪张在己方弃牌堆中的卡牌【不能】被医生复活？',
        optionsZh: ['投石机（8点普通单位）', '西吉斯蒙德·迪科斯彻（4点间谍）', '利维亚的杰洛特（15点英雄卡）'],
        correctIndex: 2,
        explanationZh: '英雄卡免疫医生复活，只有普通非英雄单位可以复活。',
      },
    ],
    unlocksAbility: 'medic',
  },
  {
    id: 'lesson_09_decoy',
    order: 9,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 9 课：诱饵牌（Decoy）——以彼之道还施彼身',
    subtitleZh: '收回对手打过来的间谍，再反手抽 2 张牌！',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '诱饵（Decoy）', explain: '替换己方场上 1 张非英雄单位并将其收回你的手牌，诱饵以 0 点留在原位。' },
    ],
    sections: [
      {
        headingZh: '为什么高玩牌组必满编诱饵？',
        bodyZh:
          '诱饵本身是 0 点，却是战术天花板！对手往你场上拍了一张 4 点迪科斯彻间谍？用诱饵把它收回手里，下回合立刻反打回去你也抽 2 张牌！或者回收「医生」「三寒鸦」再发动一次强力特效！',
        bulletPointsZh: [
          '只能回收【己方战场】上的【非英雄】单位。',
          '还能在不减少手牌总数的情况下拖延一回合，逼对手先表态。',
        ],
      },
    ],
    showcaseCardIds: ['sp_decoy', 'nr_dijkstra', 'neu_villen'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'decoy',
      instructionZh: '对手刚才把「迪科斯彻（间谍）」放到了你的近战排！请打出「诱饵」并选中迪科斯彻，把它收回你自己的手牌！',
      setup: {
        playerHand: ['sp_decoy'],
        playerDeck: ['neu_geralt', 'nr_catapult'],
        playerBoard: { melee: ['nr_dijkstra'] },
        aiBoard: { melee: ['nr_ves'] },
      },
      goalCheck: 'play_decoy',
      successExplainZh: '干得漂亮！迪科斯彻已经乖乖回到你的手牌里了，下回合就能反打回去白抽 2 张牌！',
    },
    quiz: [
      {
        questionZh: '对手把 0 点英雄间谍「神秘精灵」打到你场上，你可以用诱饵收回它吗？',
        optionsZh: ['可以', '不可以！神秘精灵是英雄卡，完全免疫诱饵'],
        correctIndex: 1,
        explanationZh: '英雄卡免疫诱饵，这也是为什么神秘精灵被公认为全游戏第一神卡！',
      },
    ],
    unlocksAbility: 'decoy',
  },
  {
    id: 'lesson_10_horn',
    order: 10,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 10 课：指挥官号角（Horn）——单排翻倍核爆',
    subtitleZh: '整排非英雄单位战力 ×2，瞬间拉出恐怖分差',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '指挥官号角', explain: '放到己方任意一排左侧号角槽，令该排所有非英雄单位战力翻倍（×2）。' },
    ],
    sections: [
      {
        headingZh: '号角的正确打开方式',
        bodyZh:
          '号角按比例翻倍，因此该排已有基础点数越高，号角收益越大！例如对 3 张总计 18 点的单位吹号角，直接净赚 +18 点！注意每排最多生效 1 个号角效果（不与领袖号角或丹德里恩重复叠乘）。',
        bulletPointsZh: [
          '英雄卡不吃号角加成，不要往全是英雄的排吹号角！',
          '吹完号角后分值暴涨，小心被对手一张灼烧带走。',
        ],
        diagramType: 'strength_formula',
      },
    ],
    showcaseCardIds: ['sp_commanders_horn', 'neu_dandelion', 'sk_draig'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'commanders_horn',
      instructionZh: '你的攻城排已有巨型投石机（6点）和弩炮（6点）共 12 点。打出「指挥官号角」并选择【攻城排】，看总分瞬间飙升至 24 点！',
      setup: {
        playerHand: ['sp_commanders_horn'],
        playerBoard: { siege: ['nr_trebuchet', 'nr_ballista'] },
        aiBoard: { melee: ['neu_geralt'] },
      },
      goalCheck: 'play_horn',
      successExplainZh: '轰！12 点瞬间翻倍成 24 点反超了对手的 15 点杰洛特！点击攻城单位还能看到完整的战力翻倍明细。',
    },
    quiz: [
      {
        questionZh: '如果你攻城排已经放了一张「指挥官号角」，再发动「弗尔泰斯特·攻城大师」领袖，该排会变成 ×4 吗？',
        optionsZh: ['会变成 ×4', '不会！同一排最多只能享受一次号角翻倍（×2）'],
        correctIndex: 1,
        explanationZh: '经典版规则每排号角效果上限为 ×2，切忌重复叠加浪费资源！',
      },
    ],
    unlocksAbility: 'commanders_horn',
  },
  {
    id: 'lesson_11_scorch',
    order: 11,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 11 课：灼烧牌（Scorch）——敌我不分的烈焰',
    subtitleZh: '焚毁全场最高战力非英雄单位，千万别烧到自己！',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '灼烧（Scorch）', explain: '摧毁敌我双方战场上战力最高的全部非英雄单位（并列最高一起烧毁）。' },
    ],
    sections: [
      {
        headingZh: '使用前必看三秒！',
        bodyZh:
          '灼烧是最容易让新手「痛击队友」的卡牌：它根本不管敌我，只找全战场非英雄战力最高的卡烧掉！如果你场上有一张 10 点普通卡，对手最高只有 8 点，你打灼烧就会把自己烧光！',
        bulletPointsZh: [
          '若场上有多张并列最高分的非英雄单位（如两张 10 点弓箭手），会一口气全部烧掉！',
          '金色英雄卡免疫灼烧，且不参与最高分比较！',
          '像「维伦特瑞坦梅斯（三寒鸦）」这样的单位灼烧只烧对手近战排，不会误伤自己。',
        ],
      },
    ],
    showcaseCardIds: ['sp_scorch', 'neu_villen', 'sc_schirru'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'scorch',
      instructionZh: '对手远程排站着两张 10 点的黑衣弓箭手（共20点），而你场上是 15 点的英雄杰洛特（免疫灼烧）！放心打出「灼烧」，一把火双杀对手主力！',
      setup: {
        playerHand: ['sp_scorch'],
        playerBoard: { melee: ['neu_geralt'] },
        aiBoard: { ranged: ['ng_black_archer', 'ng_black_archer'] },
      },
      goalCheck: 'play_scorch',
      successExplainZh: '爽快！英雄杰洛特毫发无伤，对手并列最高的 2 张 10 点黑衣弓箭手瞬间全灭，一卡净赚 20 点！',
    },
    quiz: [
      {
        questionZh: '你场上有 1 张 15 点英雄杰洛特和 1 张 8 点投石机，对手场上有 1 张 8 点投石机。此时你打出「灼烧」会发生什么？',
        optionsZh: ['只烧掉对手的 8 点投石机', '只烧掉你的 15 点杰洛特', '杰洛特免疫，敌我双方的 8 点投石机并列最高，一起被烧毁！'],
        correctIndex: 2,
        explanationZh: '英雄卡跳过判定，剩下非英雄中 8 点并列最高，所以敌我两张投石机同归于尽！',
      },
    ],
    unlocksAbility: 'scorch',
  },
  {
    id: 'lesson_12_frost',
    order: 12,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 12 课：刺骨严寒（近战天气）',
    subtitleZh: '冻结双方近战排，怪兽与近战军团的头号克星',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '刺骨严寒', explain: '将敌我双方所有【近战排】非英雄单位的基础战力统统降至 1 点。' },
    ],
    sections: [
      {
        headingZh: '天气是双刃剑，巧用排位差制胜',
        bodyZh:
          '严寒会同时冻结双方近战排！所以当你主力都在远程/攻城排（或者近战排全是英雄卡），而对手近战排铺满老巫妪、吸血鬼时，打出一张严寒就能瞬间把对手 30 点压成 4 点！',
        diagramType: 'weather_rows',
      },
    ],
    showcaseCardIds: ['sp_biting_frost', 'mo_crone_brewess'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'biting_frost',
      instructionZh: '对手近战排铺了三张老巫妪共 18 点，你的主力在攻城排（6点）。打出「刺骨严寒」，看对手近战排瞬间从 18 点暴跌到 3 点！',
      setup: {
        playerHand: ['sp_biting_frost'],
        playerBoard: { siege: ['nr_trebuchet'] },
        aiBoard: { melee: ['mo_crone_brewess', 'mo_crone_weavess', 'mo_crone_whispess'] },
      },
      goalCheck: 'play_weather',
      successExplainZh: '一卡狂砍对手 15 点战力，同时你的攻城排毫发无伤，直接 6 : 3 反超！',
    },
    quiz: [
      {
        questionZh: '打出「刺骨严寒」后，谁的近战排非英雄单位会降成 1 点？',
        optionsZh: ['只有对手的近战排', '敌我双方的近战排都会同时降成 1 点'],
        correctIndex: 1,
        explanationZh: '所有经典天气牌都是敌我不分的，打出前一定要算清楚双方各自扣多少分！',
      },
    ],
    unlocksAbility: 'biting_frost',
  },
  {
    id: 'lesson_13_fog',
    order: 13,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 13 课：蔽日浓雾（远程天气）',
    subtitleZh: '封锁双方远程弓箭手与术士排',
    estimatedMinutes: 2,
    glossaryTerms: [
      { term: '蔽日浓雾', explain: '将敌我双方所有【远程排】非英雄单位战力降至 1 点。' },
    ],
    sections: [
      {
        headingZh: '压制狙击手与连携猎龙人',
        bodyZh:
          '面对松鼠党远程阵容、尼弗迦德 10 点黑衣弓箭手或北方猎龙人三兄弟时，一张「蔽日浓雾」就能瞬间瓦解对手核心火力。',
        diagramType: 'weather_rows',
      },
    ],
    showcaseCardIds: ['sp_impenetrable_fog', 'ng_black_archer'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'impenetrable_fog',
      instructionZh: '对手远程排站着 10 点黑衣弓箭手和 6 点术士（共16点）。打出「蔽日浓雾」把他们压到只剩 2 点！',
      setup: {
        playerHand: ['sp_impenetrable_fog'],
        playerBoard: { melee: ['nr_ves'] },
        aiBoard: { ranged: ['ng_black_archer', 'ng_fringilla'] },
      },
      goalCheck: 'play_weather',
      successExplainZh: '轻松逆转！16 点远程火力瞬间变 2 点，你的 5 点近战轻松领先！',
    },
    quiz: [
      {
        questionZh: '「蔽日浓雾」会影响哪一战斗排？',
        optionsZh: ['近战排', '远程排', '攻城排'],
        correctIndex: 1,
        explanationZh: '口诀：严寒冻近战、浓雾锁远程、大雨淹攻城！',
      },
    ],
    unlocksAbility: 'impenetrable_fog',
  },
  {
    id: 'lesson_14_rain',
    order: 14,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 14 课：倾盆大雨（攻城天气）',
    subtitleZh: '淋湿双方攻城器械，瓦解北方攻城大炮',
    estimatedMinutes: 2,
    glossaryTerms: [
      { term: '倾盆大雨', explain: '将敌我双方所有【攻城排】非英雄单位战力降至 1 点。' },
    ],
    sections: [
      {
        headingZh: '攻城排的天敌',
        bodyZh:
          '北方领域双投石机、尼弗迦德重型火蝎炮、史凯利格战船全都驻扎在攻城排。一场倾盆大雨足以让数十点攻城火力化作乌有（除非对手手握晴天）。',
        diagramType: 'weather_rows',
      },
    ],
    showcaseCardIds: ['sp_torrential_rain', 'sp_skellige_storm'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'torrential_rain',
      instructionZh: '对手攻城排有重型火蝎炮（10点）和攻城塔（6点）。打出「倾盆大雨」浇灭他们的火力！',
      setup: {
        playerHand: ['sp_torrential_rain'],
        playerBoard: { melee: ['nr_ves'] },
        aiBoard: { siege: ['ng_heavy_scorpion', 'nr_siege_tower'] },
      },
      goalCheck: 'play_weather',
      successExplainZh: '完美压制！顺便记住：史凯利格风暴一张就能同时充当「浓雾 + 大雨」！',
    },
    quiz: [
      {
        questionZh: '对手在攻城排摆出了两张紧密连携的 8 点投石机（共 32 点），哪张天气卡能克制它们？',
        optionsZh: ['刺骨严寒', '蔽日浓雾', '倾盆大雨'],
        correctIndex: 2,
        explanationZh: '倾盆大雨针对攻城排，会把每张投石机基础战力先降为 1，连携后仅剩 2+2=4 点！',
      },
    ],
    unlocksAbility: 'torrential_rain',
  },
  {
    id: 'lesson_15_clear_weather',
    order: 15,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 15 课：晴天牌（Clear Weather）——拨云见日大翻盘',
    subtitleZh: '一键清除所有恶劣天气，但千万别交得太早！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '晴天', explain: '立刻清除场上全部生效中的天气，让受影响的单位瞬间恢复原有战力与增益。' },
    ],
    sections: [
      {
        headingZh: '耐心等待最佳放晴时机',
        bodyZh:
          '天气压低的是临时战力，只要打出一张「晴天」，你的整排连携与号角瞬间全额回归！高手秘诀：尽量等对手过牌或快打光手牌时再放晴天，避免刚清完对手又补一张天气！',
      },
    ],
    showcaseCardIds: ['sp_clear_weather', 'leader_foltest_lord_commander'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'clear_weather',
      instructionZh: '你的两张投石机被大雨压成了 4 点，对手已过牌（15点）。现在打出「晴天」，见证 4 点瞬间逆袭成 32 点！',
      setup: {
        playerHand: ['sp_clear_weather'],
        playerBoard: { siege: ['nr_catapult', 'nr_catapult'] },
        aiBoard: { melee: ['neu_geralt'] },
        weather: ['torrential_rain'],
        aiPassed: true,
      },
      goalCheck: 'play_clear_weather',
      successExplainZh: '绝地反击！大雨散去后两张投石机立刻恢复 16+16=32 点，反手拿下胜利！',
    },
    quiz: [
      {
        questionZh: '什么时候打出「晴天」通常最稳妥？',
        optionsZh: ['场上还没任何天气时先打为敬', '等到局末对手过牌、不会再补天气时一口气放晴翻盘'],
        correctIndex: 1,
        explanationZh: '憋到对手过牌再放晴天，对手将完全无力反制你的分数暴涨！',
      },
    ],
    unlocksAbility: 'clear_weather',
  },
  {
    id: 'lesson_16_muster',
    order: 16,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 16 课：集结类卡牌（Muster）——一呼百应铺满场',
    subtitleZh: '打出一张卡，把牌组和手牌中的同组同伴全部拉出来！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '集结（Muster）', explain: '打出时自动把牌组和手牌中的同组卡牌全部召唤上场。' },
    ],
    sections: [
      {
        headingZh: '集结的黄金换牌法则',
        bodyZh:
          '集结是怪兽与史凯利格的核心招牌。因为集结会同时拉出「牌组」和「手牌」里的同伴：如果 3 张老巫妪都在你手里，打 1 张会一下子丢光 3 张手牌；但如果你在起手换牌时把多余的 2 张换回牌组，手里只留 1 张，就能真正实现「1 张手牌换 18 点战力」！',
      },
    ],
    showcaseCardIds: ['mo_crone_brewess', 'mo_vampire_katakan', 'sk_cerys'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'muster',
      instructionZh: '你手里只有 1 张「老巫妪：煮婆（6点）」，另外两位姐妹在牌组里！打出煮婆，看三姐妹如何一回合齐聚打出 18 点！',
      setup: {
        playerFaction: 'monsters',
        playerLeaderId: 'leader_eredin_bringer',
        playerHand: ['mo_crone_brewess'],
        playerDeck: ['mo_crone_weavess', 'mo_crone_whispess'],
        aiBoard: { melee: ['neu_geralt'] },
      },
      goalCheck: 'play_muster',
      successExplainZh: '震撼吧！只消耗 1 张手牌就瞬间铺出 3 张 6 点共 18 点反超杰洛特，还顺便压缩了牌组！',
    },
    quiz: [
      {
        questionZh: '起手抽牌时你同时抽到了 2 张「老巫妪」集结卡，起手换牌阶段应该怎么做？',
        optionsZh: ['两张都留在手里', '换走其中 1 张放回牌组，手里只留 1 张触发集结即可'],
        correctIndex: 1,
        explanationZh: '把多余的集结卡换回牌组，能多抽 1 张其他有用的牌，同时打出那 1 张照样把牌组里的拉出来！',
      },
    ],
    unlocksAbility: 'muster',
  },
  {
    id: 'lesson_17_tight_bond',
    order: 17,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 17 课：紧密连携（Tight Bond）——1+1 大于 2',
    subtitleZh: '同排同名连携卡成倍增长，北方领域爆发之源',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '紧密连携', explain: '同排有 2 张同组卡则每张 ×2，有 3 张则每张 ×3，以此类推！' },
    ],
    sections: [
      {
        headingZh: '几何级爆发的秘密',
        bodyZh:
          '单张 5 点的猎龙人不起眼，2 张齐聚变成 10+10=20 点，3 张齐聚直接变成 15+15+15=45 点！如果再叠加指挥官号角，还会在此基础上再 ×2！',
        diagramType: 'strength_formula',
      },
    ],
    showcaseCardIds: ['nr_catapult', 'nr_dragon_hunter', 'nr_blue_stripes'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'tight_bond',
      instructionZh: '你的攻城排已经有一张「投石机（8点）」。打出手中第二张「投石机」，观察两张如何同时从 8 点翻倍为 16 点（总计 32 点）！',
      setup: {
        playerHand: ['nr_catapult'],
        playerBoard: { siege: ['nr_catapult'] },
        aiBoard: { melee: ['neu_geralt', 'nr_ves'] },
      },
      goalCheck: 'play_tight_bond',
      successExplainZh: '8 → 32 点！一张 8 点卡打出了净增 +24 点的恐怖爆发！',
    },
    quiz: [
      {
        questionZh: '己方近战排有 3 张 4 点基础战力的「蓝衣铁卫突击队」（紧密连携），在无天气无号角时，这 3 张合计多少点？',
        optionsZh: ['12 点', '24 点', '36 点（每张 4×3=12 点，共 36 点）'],
        correctIndex: 2,
        explanationZh: '3 张同组连携意味着每张 ×3，4×3=12，三张合计 36 点！',
      },
    ],
    unlocksAbility: 'tight_bond',
  },
  {
    id: 'lesson_18_morale_boost',
    order: 18,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 18 课：士气鼓舞（Morale Boost）',
    subtitleZh: '给同排队友集体 +1，恶劣天气下依然坚挺的增益！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '士气鼓舞', explain: '为同排所有【其他】非英雄单位提供 +1 战力（不加成自己），且在天气之后结算！' },
    ],
    sections: [
      {
        headingZh: '为什么 1 点的攻城专家很值钱？',
        bodyZh:
          '科德温攻城专家自己只有 1 点，但当你攻城排站着 4 名队友时，它能给全体各 +1（合计 +5），而且在经典规则计算顺序中：先算天气 → 再算连携 → 再加士气 → 最后乘号角！所以下了雨后士气依然能让每个队友多出 1~2 点！',
        diagramType: 'strength_formula',
      },
    ],
    showcaseCardIds: ['nr_kaedweni_siege_expert', 'sc_milva', 'mo_kayran'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'morale_boost',
      instructionZh: '你的攻城排已有 3 名攻城单位。打出「科德温攻城专家（1点 · 士气鼓舞）」，观察同排每名队友如何同时 +1 战力！',
      setup: {
        playerHand: ['nr_kaedweni_siege_expert'],
        playerBoard: { siege: ['nr_trebuchet', 'nr_ballista', 'nr_siege_tower'] },
        aiBoard: { melee: ['neu_geralt', 'nr_ves'] },
      },
      goalCheck: 'play_morale',
      successExplainZh: '1 + 3 = 净增 4 点！而且如果你随后开启攻城号角，这些士气加分还会跟着一起 ×2！',
    },
    quiz: [
      {
        questionZh: '「士气鼓舞」单位会给自己加 +1 战力吗？',
        optionsZh: ['会的', '不会，它只给同排所有【其他】非英雄单位 +1 战力'],
        correctIndex: 1,
        explanationZh: '如果同排有两张士气鼓舞卡，它们会互相给对方 +1，但各自不给自己加。',
      },
    ],
    unlocksAbility: 'morale_boost',
  },
  {
    id: 'lesson_19_agile',
    order: 19,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 19 课：敏捷单位（Agile）——灵活走位避天灾',
    subtitleZh: '可在近战排和远程排之间自由选择落位',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '敏捷（Agile）', explain: '打出时你可以自由决定放到近战排还是远程排，完美躲开单排天气！' },
    ],
    sections: [
      {
        headingZh: '松鼠党与巨熊奥拉夫的走位艺术',
        bodyZh:
          '场上刮起「刺骨严寒」冻住了近战排？没关系，把敏捷单位直接放到远程排拿满战力！或者把敏捷单位集中放到已经吹了号角的那一排直接享受翻倍！',
      },
    ],
    showcaseCardIds: ['sc_dol_blathanna_scout', 'sk_olaf', 'mo_kayran'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'agile',
      instructionZh: '当前战场正在下「刺骨严寒」（近战排会被冻成 1 点）！打出敏捷单位「百花谷侦察兵（6点）」时，记得选择【远程排】避开严寒！',
      setup: {
        playerFaction: 'scoiatael',
        playerLeaderId: 'leader_francesca_beautiful',
        playerHand: ['sc_dol_blathanna_scout'],
        aiBoard: { melee: ['mo_fiend', 'mo_griffin'] },
        weather: ['biting_frost'],
      },
      goalCheck: 'play_agile',
      successExplainZh: '漂亮的走位！避开严寒放到远程排拿满 6 点，直接压倒对手被冻成 2 点的近战大军！',
    },
    quiz: [
      {
        questionZh: '敏捷单位通常可以在哪两个战斗排之间选择放置？',
        optionsZh: ['近战排或远程排', '近战排或攻城排', '任意三排都可以'],
        correctIndex: 0,
        explanationZh: '经典版敏捷单位均可自由选择近战排或远程排。',
      },
    ],
    unlocksAbility: 'agile',
  },
  {
    id: 'lesson_20_hero',
    order: 20,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 20 课：英雄卡（Hero）——绝对免疫的双面性',
    subtitleZh: '免疫一切负面，但也吃不到己方增益！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '英雄免疫', explain: '免疫天气、灼烧、诱饵、医生复活，同时也不吃号角、士气和连携！' },
    ],
    sections: [
      {
        headingZh: '英雄卡什么时候最强？',
        bodyZh:
          '英雄卡在恶劣天气满天飞、或对手手握灼烧随时准备烧高分怪时价值最高！但请记住：它们不会被号角翻倍，也不会被医生复活，所以不要把号角浪费在只有英雄卡的一排。',
      },
    ],
    showcaseCardIds: ['neu_geralt', 'neu_ciri', 'nr_vernon_roche'],
    interactiveDemo: {
      type: 'ability_sandbox',
      highlightAbility: 'hero',
      instructionZh: '战场同时生效严寒和浓雾！打出金色英雄「希里（15点）」，体验完全无视恶劣天气稳拿 15 点！',
      setup: {
        playerHand: ['neu_ciri'],
        aiBoard: { melee: ['mo_fiend', 'mo_griffin'], ranged: ['ng_black_archer'] },
        weather: ['biting_frost', 'impenetrable_fog'],
      },
      goalCheck: 'play_hero',
      successExplainZh: '稳如磐石！不管场上风雪交加，英雄希里雷打不动 15 点直接掌控全局！',
    },
    quiz: [
      {
        questionZh: '你近战排只有 1 张 15 点英雄杰洛特，再对该排吹响「指挥官号角」，杰洛特会变成 30 点吗？',
        optionsZh: ['会变成 30 点', '不会！英雄卡免疫号角，仍然是 15 点'],
        correctIndex: 1,
        explanationZh: '英雄卡是双向免疫的：既不怕天气灼烧，也不吃号角士气！',
      },
    ],
    unlocksAbility: 'hero',
  },
  {
    id: 'lesson_21_leader',
    order: 21,
    stage: 'stage2_abilities',
    stageTitleZh: '第二阶段 · 认识特殊卡牌',
    titleZh: '第 21 课：领袖技能（Leader Ability）',
    subtitleZh: '每场比赛免费一次的战略底牌，不占手牌名额！',
    estimatedMinutes: 3,
    glossaryTerms: [
      { term: '领袖技能', explain: '放在战场左侧的阵营统帅，每场比赛可激活 1 次（布兰王为全程被动），相当于多 1 次行动机会！' },
    ],
    sections: [
      {
        headingZh: '别把领袖技能留到比赛结束都没用！',
        bodyZh:
          '很多新手整场打完忘了点左下角的领袖卡！领袖技能不仅效果强大（翻倍整排、一键晴天、窥视手牌、偷取墓地），而且发动时消耗的是一个回合而不是手牌，还能巧妙拖延节奏！',
      },
    ],
    showcaseCardIds: ['leader_foltest_siege_master', 'leader_emhyr_majesty', 'leader_eredin_bringer'],
    interactiveDemo: {
      type: 'ability_sandbox',
      instructionZh: '你手里已经没牌了，但攻城排有 2 张投石机（32点），暂时落后对手（40点）。点击左侧「弗尔泰斯特·攻城大师」发动领袖技能逆转！',
      setup: {
        playerHand: [],
        playerBoard: { siege: ['nr_catapult', 'nr_catapult'] },
        aiBoard: { melee: ['neu_geralt', 'neu_ciri', 'nr_vernon_roche'] },
        aiPassed: true,
      },
      goalCheck: 'use_leader',
      successExplainZh: '64 : 40 极限逆袭！记住每场比赛都要把领袖技能用在最致命的刀刃上！',
    },
    quiz: [
      {
        questionZh: '发动主动领袖技能会消耗你手牌中的卡牌吗？',
        optionsZh: ['会弃掉 1 张手牌', '不会！发动领袖技能占用本回合行动，但不消耗任何手牌'],
        correctIndex: 1,
        explanationZh: '正因不消耗手牌，领袖技能往往相当于额外赚到了半张到一张的手牌节奏！',
      },
    ],
  },

  // ================= STAGE 3: STRATEGY (6 Lessons) =================
  {
    id: 'lesson_22_card_advantage',
    order: 22,
    stage: 'stage3_strategy',
    stageTitleZh: '第三阶段 · 理解策略',
    titleZh: '第 22 课：手牌优势 vs 点数优势',
    subtitleZh: '为什么牌多比一时分高更重要？如何节省强力卡牌？',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '手牌优势', explain: '你的剩余手牌比对手多，意味着你能看到对手所有底牌后再做最后决策。' },
      { term: '点数优势', explain: '当前小局战力领先，但若以多耗 3 张手牌为代价，后两局往往会崩盘。' },
    ],
    sections: [
      {
        headingZh: '别被一时的分数迷惑',
        bodyZh:
          '假设第 1 局对手一顿狂甩牌把分数冲到 38 点但只剩 4 张手牌，而你场上只有 12 点但手里稳握 8 张牌。谁占绝对优势？是你！你只需果断过牌送他第 1 局，后面两局你 8 张打他 4 张几乎稳操胜券！',
        diagramType: 'card_advantage',
      },
    ],
    showcaseCardIds: ['nr_thaler', 'nr_dijkstra', 'sp_decoy'],
    strategyCase: {
      principleZh: '昆特牌是三局资源分配战：每多保留 1 张手牌，决胜局就多 10~20 点的潜在爆发力。',
      goodCaseZh: '对手第 1 局多交 3 张牌取得大比分领先 → 我方果断过牌，带着 +3 手牌优势轻松连赢第 2、3 局。',
      badCaseZh: '不服气把杰洛特、双投石机全交在第一局勉强追平反超，结果后两局只剩 2 张小牌惨遭翻盘。',
    },
    interactiveDemo: {
      type: 'strategy_case',
      instructionZh: '第 1 小局对手甩出大批怪兽冲到 30 分，只剩 4 张手牌；你 6 分但有 7 张手牌！请做出职业牌手的决定：果断「过牌」保住巨大手牌优势！',
      setup: {
        round: 1,
        playerHand: ['neu_geralt', 'neu_ciri', 'nr_catapult', 'nr_catapult', 'nr_dun_banner_medic', 'sp_clear_weather', 'nr_ves'],
        playerBoard: { siege: ['nr_trebuchet'] },
        aiHand: ['mo_fiend', 'mo_griffin', 'mo_forktail', 'mo_ice_giant'],
        aiBoard: { melee: ['mo_crone_brewess', 'mo_crone_weavess', 'mo_crone_whispess', 'mo_draug', 'mo_fiend'] },
      },
      goalCheck: 'pass_round',
      successExplainZh: '大师级判断！舍弃第 1 局后，你 7 张王牌打对手 4 张普通牌，后两局随便赢！',
    },
    quiz: [
      {
        questionZh: '第 1 小局你落后 24 分，但你的手牌比对手多 3 张，此时最合理的策略通常是？',
        optionsZh: ['立刻砸出所有英雄卡死磕第 1 局', '果断过牌放弃第 1 局，带着手牌优势收割第 2、3 局'],
        correctIndex: 1,
        explanationZh: '用一小局换取 3 张手牌优势，在经典昆特牌里几乎等于提前锁定胜局！',
      },
    ],
  },
  {
    id: 'lesson_23_round1_control',
    order: 23,
    stage: 'stage3_strategy',
    stageTitleZh: '第三阶段 · 理解策略',
    titleZh: '第 23 课：第一轮的进退艺术',
    subtitleZh: '什么时候全力抢第一局？什么时候见好就收？',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '赢下第 1 局红利', explain: '赢下第 1 局后，第 2 局你完全没有输球压力，可以随心所欲消耗对手或直接空过！' },
    ],
    sections: [
      {
        headingZh: '第一局的两大赢法',
        bodyZh:
          '第一局你不需要盲目死战，而是追求「两个好结果之一」：① 同等手牌甚至更少手牌赢下第一局（北方还能额外抽 1 张！）；② 让对手被迫多交 2~3 张手牌才能赢下第一局。',
      },
    ],
    showcaseCardIds: ['nr_blue_stripes', 'nr_vernon_roche'],
    strategyCase: {
      principleZh: '第 1 局优先用中低价值牌与间谍试探，建立 15+ 分领先时过牌施压，或落后过多时及时止损。',
      goodCaseZh: '先下间谍抽牌，再下蓝衣铁卫连携领先 16 分后过牌，对手想赢必须多交 2~3 张强牌。',
      badCaseZh: '第 1 局开场直接交光英雄和领袖，即使赢了也失去后手底牌。',
    },
    interactiveDemo: {
      type: 'strategy_case',
      instructionZh: '第 1 局你手里有「塔勒（1点间谍）」和「杰洛特（15点）」。不要急着交杰洛特，先打「塔勒」抽 2 张牌试探对手吧！',
      setup: {
        round: 1,
        playerHand: ['nr_thaler', 'neu_geralt', 'nr_ves'],
        playerDeck: ['nr_catapult', 'nr_blue_stripes'],
        aiHand: ['mo_fiend', 'mo_griffin', 'mo_draug', 'mo_earth_elemental'],
      },
      goalCheck: 'play_spy',
      successExplainZh: '标准开局！第 1 局优先打间谍拉满牌差，把杰洛特等终结牌留到后面。',
    },
    quiz: [
      {
        questionZh: '为什么北方领域特别喜欢在合理代价内争取赢得第 1 小局？',
        optionsZh: ['因为赢下第 1 局不仅掌握第 2 局主动权，还能立刻触发北方被动多抽 1 张牌！', '因为北方领域输掉第 1 局就判负'],
        correctIndex: 0,
        explanationZh: '北方领域胜局抽 1 张牌，能把第 1 局小胜直接变成第 2 局手牌优势！',
      },
    ],
  },
  {
    id: 'lesson_24_round2_and_round3',
    order: 24,
    stage: 'stage3_strategy',
    stageTitleZh: '第三阶段 · 理解策略',
    titleZh: '第 24 课：第二轮消耗与第三轮决胜',
    subtitleZh: '赢下第一局后，第二局怎么逼迫对手交出王牌？',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '第 2 局逼牌（Bleed）', explain: '你手握 2 颗宝石、对手只有 1 颗宝石时，你在第 2 局每出一张便宜牌，对手都必须回应防被 2:0 带走！' },
    ],
    sections: [
      {
        headingZh: '手握 1 局领先的心理压迫',
        bodyZh:
          '如果你赢了第 1 局，第 2 局对手已经站在悬崖边（再输就 0:2 结束）。你可以打出剩余间谍、低战力普通卡，逼对手不断交牌甚至交出杰洛特或领袖，然后你见好就收点击过牌，把自己的医生、双投石机和英雄全留在第 3 局降维打击！',
      },
    ],
    showcaseCardIds: ['nr_dun_banner_medic', 'neu_yennefer', 'nr_catapult'],
    strategyCase: {
      principleZh: '赢下第 1 局 → 第 2 局打间谍/低价值牌消耗对手或直接空过 → 第 3 局用医生+连携+英雄终结！',
      goodCaseZh: '第 2 局把对手墓地/手牌里的主力骗出来后主动过牌，第 3 局用褐旗营医生复活投石机一波带走。',
      badCaseZh: '第 2 局明明手牌不多还强行想 2:0，结果被对手守住反而在第 3 局断牌。',
    },
    interactiveDemo: {
      type: 'strategy_case',
      instructionZh: '第 3 小局决胜！弃牌堆里有你第 1 局用过的「投石机（8点）」，场上已有一张「投石机（8点）」。打出「叶奈法（英雄医生）」复活第二张投石机打出 39 点绝杀！',
      setup: {
        round: 3,
        playerGems: 1,
        aiGems: 1,
        playerHand: ['neu_yennefer'],
        playerDiscard: ['nr_catapult'],
        playerBoard: { siege: ['nr_catapult'] },
        aiBoard: { melee: ['neu_geralt', 'mo_draug'] },
        aiPassed: true,
      },
      goalCheck: 'play_medic',
      successExplainZh: '教科书般的第 3 局决胜！叶奈法(7) + 复活双投石机连携(32) = 39 : 25 完美收官！',
    },
    quiz: [
      {
        questionZh: '你赢下了第 1 小局（你 2 颗宝石，对手 1 颗宝石），第 2 小局对手为了不被 2:0 淘汰，处于什么状态？',
        optionsZh: ['对手可以随便过牌放弃第 2 局', '对手绝对不能输第 2 局，必须被迫回应你的每一张消耗牌'],
        correctIndex: 1,
        explanationZh: '这就是赢下第 1 局的战略霸权：进可 2:0，退可消耗完对手手牌再决胜第 3 局！',
      },
    ],
  },
  {
    id: 'lesson_25_spy_decoy_war',
    order: 25,
    stage: 'stage3_strategy',
    stageTitleZh: '第三阶段 · 理解策略',
    titleZh: '第 25 课：间谍与诱饵的顶级博弈',
    subtitleZh: '如何用诱饵和医生把对手的间谍变成你的提款机',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '间谍大战', explain: '北方与尼弗迦德内战的经典名场面：双方互相用诱饵回收间谍、医生复活间谍，把整副牌库都抽穿！' },
    ],
    sections: [
      {
        headingZh: '别急着把诱饵用在普通小兵身上',
        bodyZh:
          '面对北方领域或尼弗迦德帝国时，起手摸到「诱饵」一定要捏稳！只要对手往你场上丢出迪科斯彻、斯坦尼斯、塔勒或瓦提尔，你立刻用诱饵收回来反打，瞬间反转 2 张手牌差！第 2 局还可以用医生把你墓地里（上一局对手送你的）间谍再拉出来抽 2 张！',
      },
    ],
    showcaseCardIds: ['sp_decoy', 'nr_dijkstra', 'ng_vattier', 'nr_dun_banner_medic'],
    strategyCase: {
      principleZh: '对阵间谍阵营时，诱饵与医生优先用来回收/复活间谍，最大化手牌差。',
      goodCaseZh: '对手下 4 点迪科斯彻 → 我方诱饵收回 → 下回合反打迪科斯彻抽 2 张，白赚手牌！',
      badCaseZh: '第 1 回合随手用诱饵回收一张 5 点白板单位，等对手下间谍时手里没诱饵了。',
    },
    interactiveDemo: {
      type: 'strategy_case',
      instructionZh: '对手刚刚往你近战排丢了一张「瓦提尔·德·里多（4点间谍）」！用你手里的「诱饵」把它收进手牌准备反打！',
      setup: {
        playerHand: ['sp_decoy', 'nr_ves'],
        playerBoard: { melee: ['ng_vattier', 'nr_siegfried'] },
        aiBoard: { melee: ['ng_cahir'] },
      },
      goalCheck: 'play_decoy',
      successExplainZh: '精准反制！把瓦提尔收进手里，对手不仅没拉开手牌差，下回合你反打回去还能反超手牌！',
    },
    quiz: [
      {
        questionZh: '对阵尼弗迦德帝国时，手里握着一张「诱饵」，最理想的目标是？',
        optionsZh: ['回收自己的一张 5 点普通近战单位', '等待对手把非英雄间谍放到你场上，立刻用诱饵收回反打'],
        correctIndex: 1,
        explanationZh: '回收敌方间谍再反打，相当于让你用一张诱饵凭空换来 2 张新牌！',
      },
    ],
  },
  {
    id: 'lesson_26_weather_and_scorch_defense',
    order: 26,
    stage: 'stage3_strategy',
    stageTitleZh: '第三阶段 · 理解策略',
    titleZh: '第 26 课：识别天气威胁与防范灼烧',
    subtitleZh: '不要把鸡蛋全放一个篮子，学会避开全场最高分陷阱',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '防灼烧（Playing around Scorch）', explain: '尽量不让多张同分高战力普通单位并列全场最高，或者等对手交牌后再开号角。' },
      { term: '排位分散', explain: '把战力分散到近战、远程、攻城三排，防止一张天气卡让你全军覆没。' },
    ],
    sections: [
      {
        headingZh: '两大杀招的破解心法',
        bodyZh:
          '① 防天气：别在手里没「晴天」时把 80% 点数全堆在单一战斗排；或者留住晴天等到对手过牌再放。\n② 防灼烧：当你有两张 8 点投石机和一张 10 点普通卡时，先下两张投石机变 16 点很容易被一烧双杀；若能错开战力，或利用英雄卡保护核心，就能大大降低灼烧损失！',
      },
    ],
    showcaseCardIds: ['sp_scorch', 'sp_clear_weather', 'neu_geralt'],
    strategyCase: {
      principleZh: '先防风险再贪爆发：对手手牌多且可能藏着灼烧/天气时，先用英雄卡或分散排位试探。',
      goodCaseZh: '先下 15 点英雄杰洛特和普通 6 点卡逼对手行动，等对手手牌耗尽或交过灼烧后，再拍双投石机+号角。',
      badCaseZh: '开场第 2 回合就一口气拍出双投石机（各16点），被对手一张灼烧同时蒸发 32 点。',
    },
    interactiveDemo: {
      type: 'strategy_case',
      instructionZh: '你场上已经有两张 8 点投石机（各16点）。你手里有「灼烧」和「杰洛特（15点英雄）」。千万别误点灼烧烧死自己！请打出「杰洛特」安全扩大领先！',
      setup: {
        playerHand: ['sp_scorch', 'neu_geralt'],
        playerBoard: { siege: ['nr_catapult', 'nr_catapult'] },
        aiBoard: { ranged: ['ng_black_archer'] },
      },
      goalCheck: 'play_hero',
      successExplainZh: '非常清醒！此时若用灼烧会烧掉自己两张 16 点投石机（惨亏 32 点），下英雄杰洛特才是明智之选！',
    },
    quiz: [
      {
        questionZh: '什么情况下最容易被对手一张「灼烧」直接打崩？',
        optionsZh: ['场上放了两张 15 点金色英雄卡', '同排有 3 张并列 15 点的普通紧密连携单位且对手还有大量手牌'],
        correctIndex: 1,
        explanationZh: '多张并列最高分的普通单位会被一张灼烧一锅端，而英雄卡完全免疫灼烧！',
      },
    ],
  },
  {
    id: 'lesson_27_horn_combo_and_reading',
    order: 27,
    stage: 'stage3_strategy',
    stageTitleZh: '第三阶段 · 理解策略',
    titleZh: '第 27 课：号角连携搭配与读牌决策',
    subtitleZh: '观察对手剩余手牌，在最致命的一回合打出满额爆发',
    estimatedMinutes: 4,
    glossaryTerms: [
      { term: '读牌与控节奏', explain: '随时盯紧顶部的「对手剩余手牌数」和右侧「弃牌堆」，判断对手是否已交过关键牌。' },
    ],
    sections: [
      {
        headingZh: '连携 + 号角 = 终结比赛的利剑',
        bodyZh:
          '先铺连携单位，再视对手手牌情况决定何时吹号角：如果对手手牌只剩 1~2 张或已经过牌，立刻开启「连携 + 指挥官号角 / 攻城大师」，一回合暴涨 20~40 点让对手彻底绝望！',
      },
    ],
    showcaseCardIds: ['nr_catapult', 'sp_commanders_horn', 'leader_foltest_siege_master'],
    strategyCase: {
      principleZh: '爆发技能留作终结技，出牌前永远先看三样信息：① 当前比分差 ② 双方剩余手牌数 ③ 当前小局与生命宝石。',
      goodCaseZh: '对手只剩 0 张牌已过牌，我方连携排吹响号角精准反超并保留其余手牌。',
      badCaseZh: '场上只有 1 张 4 点单位时就迫不及待吹掉唯一的指挥官号角。',
    },
    interactiveDemo: {
      type: 'strategy_case',
      instructionZh: '毕业大考！对手已经过牌（总分 30），你攻城排站着两张紧密连携的「投石机（16+16=32？不，刚才被大雨淋过现在晴天刚停... 目前有两张 5 点猎龙人在远程排合计 20 点）」。打出「指挥官号角」选择【远程排】，将 20 点瞬间翻倍为 40 点绝杀对手！',
      setup: {
        round: 3,
        playerGems: 1,
        aiGems: 1,
        playerHand: ['sp_commanders_horn'],
        playerBoard: { ranged: ['nr_dragon_hunter', 'nr_dragon_hunter'] },
        aiBoard: { melee: ['neu_geralt', 'neu_ciri'] },
        aiPassed: true,
      },
      goalCheck: 'play_horn',
      successExplainZh: '恭喜你学完全部 27 节零基础到进阶课程！20 点猎龙人吹号角变 40 点一举击穿双 15 点英雄！你现在已经准备好进入「新手引导对战」和「战术训练场」大显身手了！',
    },
    quiz: [
      {
        questionZh: '每回合决定「继续出牌还是过牌」前，最重要的三项公开信息是？',
        optionsZh: ['卡牌插画好不好看', '当前比分差、双方剩余手牌数、双方剩余生命宝石数', '对手的名字长度'],
        correctIndex: 1,
        explanationZh: '时刻盯紧比分、手牌差和宝石数，你就已经掌握了昆特牌大师的核心视角！',
      },
    ],
  },
];
