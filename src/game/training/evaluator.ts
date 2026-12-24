import { getCardDef } from '../../data/cards';
import type { GameState } from '../../types/game';
import type { TrainingScenario } from '../../types/learning';
import { computePlayerScore } from '../scoring/calculator';

export interface TrainingEvalResult {
  status: 'in_progress' | 'passed' | 'failed';
  headlineZh: string;
  explanationZh: string;
}

export function evaluateTrainingState(
  scenario: TrainingScenario,
  initialState: GameState,
  currentState: GameState
): TrainingEvalResult {
  const pScore = computePlayerScore(currentState.players.player, currentState.weather).total;
  const aiScore = computePlayerScore(currentState.players.ai, currentState.weather).total;
  const initialHandLen = initialState.players.player.hand.length;
  const currentHandLen = currentState.players.player.hand.length;
  const actionsTaken =
    currentState.currentRoundCardsPlayed.player +
    (currentState.players.player.leaderUsed ? 1 : 0) +
    (currentState.players.player.passed ? 1 : 0);

  if (currentState.phase === 'selecting_target') {
    return {
      status: 'in_progress',
      headlineZh: '请完成目标选择',
      explanationZh: currentState.pendingSelection?.promptZh ?? '请选择目标完成本步操作。',
    };
  }

  switch (scenario.winCondition) {
    case 'gain_card_advantage': {
      if (currentHandLen > initialHandLen) {
        return {
          status: 'passed',
          headlineZh: '训练通过！成功建立手牌优势',
          explanationZh: scenario.solutionExplainZh,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未达成目标：手牌没有净增加',
          explanationZh: '打出普通单位会让手牌减少 1 张；只有打出「间谍牌」抽 2 张才能让手牌数净增加！请重试。',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'recover_spy_with_decoy': {
      const hasSpyInHand = currentState.players.player.hand.some((c) =>
        getCardDef(c.cardId).abilities.includes('spy')
      );
      if (hasSpyInHand) {
        return {
          status: 'passed',
          headlineZh: '训练通过！成功回收敌方间谍',
          explanationZh: scenario.solutionExplainZh,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未回收间谍',
          explanationZh: '你需要使用「诱饵」并选择己方近战排上的敌方间谍「迪科斯彻」将其收回手牌！',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'revive_unit_and_lead': {
      if (pScore > aiScore && currentState.players.player.discard.length < initialState.players.player.discard.length) {
        return {
          status: 'passed',
          headlineZh: '训练通过！医生复活成功反超',
          explanationZh: `当前比分 ${pScore} : ${aiScore}！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未通过：未能复活主力反超比分',
          explanationZh: '请打出「褐旗营医生」并从弃牌堆复活 8 点「投石机」，合计 13 点即可反超 12 点对手！',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'weather_cripple_enemy': {
      if (pScore > aiScore && currentState.weather.length > 0) {
        return {
          status: 'passed',
          headlineZh: '训练通过！天气精准压制对手',
          explanationZh: `比分瞬间变为 ${pScore} : ${aiScore}！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未通过：天气没有压制到对手主力排',
          explanationZh: '对手主力在「近战排」，必须使用「刺骨严寒」才能冻结他们（倾盆大雨只会淋湿你自己的攻城排）！',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'clear_weather_and_lead': {
      if (pScore > aiScore && currentState.weather.length === 0) {
        return {
          status: 'passed',
          headlineZh: '训练通过！晴天一键翻盘',
          explanationZh: `天气清除后比分逆转为 ${pScore} : ${aiScore}！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未通过：尚未清除倾盆大雨',
          explanationZh: '普通补分无法追上 15 分，打出「晴天」让两张投石机瞬间恢复 32 点才是正解！',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'horn_boost_win': {
      if (pScore > aiScore) {
        return {
          status: 'passed',
          headlineZh: '训练通过！号角选排精准反超',
          explanationZh: `当前比分 ${pScore} : ${aiScore}！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未通过：号角可能吹到了英雄所在的近战排',
          explanationZh: '金色英雄杰洛特免疫号角加成！应该把号角放到有普通单位的「远程排」翻倍拿分！',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'scorch_enemy_only': {
      const myUnitsAfter =
        currentState.players.player.board.melee.units.length +
        currentState.players.player.board.ranged.units.length +
        currentState.players.player.board.siege.units.length;
      if (pScore > aiScore && myUnitsAfter === 1) {
        return {
          status: 'passed',
          headlineZh: '训练通过！精准灼烧双杀对手',
          explanationZh: `当前比分 ${pScore} : ${aiScore}！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未通过：请打出灼烧烧毁敌方高分主力',
          explanationZh: scenario.hintZh,
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'trigger_tight_bond_win':
    case 'trigger_muster_win':
    case 'hero_survive_weather':
    case 'outscore_ai': {
      if (pScore > aiScore) {
        return {
          status: 'passed',
          headlineZh: '训练通过！精彩反超！',
          explanationZh: `最终比分 ${pScore} : ${aiScore}！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns || currentState.phase === 'round_end' || currentState.phase === 'match_end') {
        return {
          status: 'failed',
          headlineZh: `未通过（当前 ${pScore} : ${aiScore}）`,
          explanationZh: `提示：${scenario.hintZh}`,
        };
      }
      return { status: 'in_progress', headlineZh: `继续操作（剩余 ${scenario.maxTurns - actionsTaken} 步）`, explanationZh: scenario.objectiveZh };
    }

    case 'pass_safely':
    case 'concede_extreme_gap': {
      if (currentState.players.player.passed && currentState.currentRoundCardsPlayed.player === 0) {
        return {
          status: 'passed',
          headlineZh: '训练通过！大师级过牌时机！',
          explanationZh: scenario.solutionExplainZh,
        };
      }
      if (currentState.currentRoundCardsPlayed.player > 0 || currentState.players.player.leaderUsed) {
        return {
          status: 'failed',
          headlineZh: '未通过：这里不该再浪费手牌！',
          explanationZh: scenario.hintZh,
        };
      }
      return { status: 'in_progress', headlineZh: '请做出决策', explanationZh: scenario.objectiveZh };
    }

    case 'win_round_saving_hero': {
      const keptGeralt = currentState.players.player.hand.some((c) => c.cardId === 'neu_geralt');
      if (pScore > aiScore && keptGeralt) {
        return {
          status: 'passed',
          headlineZh: '训练通过！低成本赢下本局并保住了杰洛特',
          explanationZh: `比分 ${pScore} : ${aiScore}，且 15 点杰洛特完好留在了手牌中！${scenario.solutionExplainZh}`,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: keptGeralt ? '未能反超比分' : '未通过：浪费了关键英雄「杰洛特」！',
          explanationZh: '只差 5 分反超，打出 5 点的「薇丝」就足够赢了，把 15 点杰洛特省到下一局吧！',
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'bleed_round2': {
      const keptBothHeroes =
        currentState.players.player.hand.some((c) => c.cardId === 'neu_geralt') &&
        currentState.players.player.hand.some((c) => c.cardId === 'neu_ciri');
      if (currentState.currentRoundCardsPlayed.player >= 1 && keptBothHeroes) {
        return {
          status: 'passed',
          headlineZh: '训练通过！漂亮的第 2 局消耗战！',
          explanationZh: scenario.solutionExplainZh,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '未通过：消耗阶段请保留两位 15 点核心英雄！',
          explanationZh: scenario.hintZh,
        };
      }
      return { status: 'in_progress', headlineZh: '请继续行动', explanationZh: scenario.objectiveZh };
    }

    case 'avoid_scorch_trap': {
      const catapultsOnBoard = currentState.players.player.board.siege.units.filter(
        (u) => u.cardId === 'nr_catapult'
      ).length;
      const playedHero = currentState.players.player.board.melee.units.some(
        (u) => u.cardId === 'nr_vernon_roche'
      );
      if (playedHero && catapultsOnBoard === 1) {
        return {
          status: 'passed',
          headlineZh: '训练通过！成功避开灼烧陷阱！',
          explanationZh: scenario.solutionExplainZh,
        };
      }
      if (actionsTaken >= scenario.maxTurns) {
        return {
          status: 'failed',
          headlineZh: '踩中陷阱！两张 16 点投石机并列最高极易被对手一烧全灭！',
          explanationZh: scenario.hintZh,
        };
      }
      return { status: 'in_progress', headlineZh: '请谨慎出牌', explanationZh: scenario.objectiveZh };
    }
  }
}
