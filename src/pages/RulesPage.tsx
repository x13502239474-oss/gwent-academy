import React from 'react';
import { BookOpen, Shield, Sparkles } from 'lucide-react';
import { ABILITY_META, GWENT_GLOSSARY } from '../data/cards';
import type { AbilityType } from '../types/game';

export const RulesPage: React.FC = () => {
  return (
    <div style={{ maxWidth: 980, width: '100%', margin: '0 auto', padding: '12px 12px 32px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="gwent-panel-gold" style={{ padding: 16 }}>
        <h2 style={{ margin: '0 0 6px', color: '#fde68a', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={20} /> 《巫师3：狂猎》经典昆特牌官方规则速查
        </h2>
        <p style={{ margin: 0, fontSize: '0.86rem', color: '#cbb799', lineHeight: 1.6 }}>
          本项目严格遵循 <strong>CD PROJEKT RED《巫师3：狂猎》（含石之心、血与酒）游戏内经典版昆特牌规则</strong>，绝不混入后来独立发行的竞技版昆特牌（Gwent: The Witcher Card Game）规则。
        </p>
      </div>

      {/* Core Match Rules */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <h3 style={{ margin: '0 0 8px', color: '#fde68a', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <BookOpen size={16} /> 一、完整对局流程
        </h3>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.88rem', lineHeight: 1.75, color: '#e5d4b7' }}>
          <li><strong>组牌要求：</strong>选定 1 个阵营 + 1 位领袖；至少 22 张单位卡（含英雄），最多 10 张特殊/天气卡。</li>
          <li><strong>起手与先手：</strong>双方各从洗匀的牌组抽 10 张牌；随机掷硬币决定先手（若仅一方为松鼠党，由松鼠党决定先后手）。</li>
          <li><strong>起手换牌（Mulligan）：</strong>双方各自最多可选择 2 张不想要的手牌放回牌组重抽。</li>
          <li><strong>交替行动：</strong>轮流每次执行三选一：① 打出 1 张手牌；② 发动 1 次领袖技能（每场限 1 次）；③ 宣布过牌（Pass）。</li>
          <li><strong>过牌与小局结算：</strong>一旦过牌，本小局不能再出牌，另一方可继续出牌或过牌。双方均过牌后比较双方总战力，低分方熄灭 1 颗生命宝石（初始 2 颗）。平局双方各扣 1 颗（尼弗迦德被动平局直接判胜）。</li>
          <li><strong>跨局不补满手牌：</strong>小局结束清空战场，剩余手牌全部带入下一局，<strong>不会</strong>自动抽满 10 张！先耗尽对手 2 颗生命宝石者获胜。</li>
        </ol>
      </div>

      {/* Strength Formula */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <h3 style={{ margin: '0 0 8px', color: '#fde68a', fontSize: '1.05rem' }}>
          二、经典版战力叠加与结算顺序
        </h3>
        <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: '#e5d4b7', lineHeight: 1.6 }}>
          <strong>英雄卡（金色边框）：</strong>完全免疫天气、灼烧、诱饵、医生复活，也不受号角、士气鼓舞、紧密连携影响，战力恒定等于基础战力。
        </p>
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#e5d4b7', lineHeight: 1.6 }}>
          <strong>普通非英雄单位按以下严格顺序计算：</strong>
          <br />
          ① <strong>基础战力</strong> → ② <strong>天气效果</strong>（严寒/浓雾/大雨/风暴将对应排降至 1 点；布兰王领袖则减半向上取整）→ ③ <strong>紧密连携</strong>（同排 N 张同组卡 ×N）→ ④ <strong>士气鼓舞</strong>（同排每张其他士气单位 +1）→ ⑤ <strong>指挥官号角 / 号角单位</strong>（整排 ×2，每排最多叠加一次）。
        </p>
      </div>

      {/* Ability Reference */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <h3 style={{ margin: '0 0 10px', color: '#fde68a', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={16} /> 三、全部卡牌特殊能力速查
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
          {(
            [
              'spy',
              'medic',
              'decoy',
              'tight_bond',
              'muster',
              'morale_boost',
              'agile',
              'hero',
              'scorch',
              'scorch_melee',
              'commanders_horn',
              'horn_unit',
              'biting_frost',
              'impenetrable_fog',
              'torrential_rain',
              'skellige_storm',
              'clear_weather',
            ] as AbilityType[]
          ).map((ab) => (
            <div key={ab} className="gwent-panel" style={{ padding: 9, borderLeft: `3px solid ${ABILITY_META[ab].badgeColor}` }}>
              <strong style={{ color: ABILITY_META[ab].badgeColor, fontSize: '0.86rem' }}>
                {ABILITY_META[ab].nameZh}
              </strong>
              <div style={{ fontSize: '0.8rem', color: '#e5d4b7', marginTop: 3, lineHeight: 1.5 }}>
                {ABILITY_META[ab].shortDescZh}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Beginner Glossary */}
      <div className="gwent-panel" style={{ padding: 14 }}>
        <h3 style={{ margin: '0 0 10px', color: '#fde68a', fontSize: '1.05rem' }}>
          四、新手专业术语通俗词典
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8 }}>
          {GWENT_GLOSSARY.map((g) => (
            <div key={g.term} className="gwent-panel" style={{ padding: 10 }}>
              <div style={{ fontWeight: 700, color: '#fde68a', fontSize: '0.86rem' }}>{g.term}</div>
              <div style={{ fontSize: '0.8rem', color: '#e5d4b7', marginTop: 3, lineHeight: 1.55 }}>{g.explain}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
