const CardUtils = require('./cards');
const Logger = require('./logger');

// 游戏引擎类 - 管理游戏状态和逻辑
class GameEngine {
  constructor(roomCode) {
    this.roomCode = roomCode;
    this.players = []; // 玩家信息
    this.playerHands = [[], [], [], []]; // 玩家手牌
    this.currentPlayer = 0; // 当前出牌玩家索引
    this.currentSuit = null; // 当前花色
    this.playHistory = []; // 出牌历史
    this.gameStatus = 'waiting'; // waiting, playing, finished
    this.deck = [];
    this.startedAt = null;
    this.finishedAt = null;
  }

  // 初始化游戏
  initializeGame(players) {
    this.players = players;
    this.gameStatus = 'playing';
    this.startedAt = new Date();
    
    // 发牌
    this.deck = CardUtils.generateDeck();
    const shuffledHands = CardUtils.dealCards();
    
    // 分配手牌并排序
    for (let i = 0; i < 4; i++) {
      this.playerHands[i] = CardUtils.sortHand(shuffledHands[i]);
    }
    
    // 确定首轮出牌玩家（有黑桃7的玩家）
    for (let i = 0; i < 4; i++) {
      if (this.playerHands[i].includes('S7')) {
        this.currentPlayer = i;
        break;
      }
    }
    
    this.currentSuit = 'S'; // 首轮花色为黑桃
    
    Logger.gameLog(this.roomCode, '游戏初始化完成', {
      players: this.players.map(p => p.userId),
      firstPlayer: this.currentPlayer
    });
    
    return this.getGameState();
  }

  // 处理出牌
  playCards(playerIndex, cards) {
    if (this.gameStatus !== 'playing') {
      throw new Error('游戏未开始或已结束');
    }
    
    if (playerIndex !== this.currentPlayer) {
      throw new Error('不是当前玩家的回合');
    }
    
    // 验证出牌合法性
    const validation = CardUtils.validatePlay(
      cards, 
      this.currentSuit, 
      this.playHistory.length === 0
    );
    
    if (!validation.valid) {
      throw new Error(validation.reason);
    }
    
    // 从玩家手牌中移除出的牌
    for (const card of cards) {
      const cardIndex = this.playerHands[playerIndex].indexOf(card);
      if (cardIndex === -1) {
        throw new Error('玩家没有这张牌');
      }
      this.playerHands[playerIndex].splice(cardIndex, 1);
    }
    
    // 更新当前花色
    this.currentSuit = cards[0].charAt(0);
    
    // 记录出牌历史
    const playRecord = {
      playerIndex,
      playerId: this.players[playerIndex].userId,
      cards,
      suit: this.currentSuit,
      timestamp: new Date()
    };
    
    this.playHistory.push(playRecord);
    
    Logger.gameLog(this.roomCode, '玩家出牌', playRecord);
    
    // 检查游戏是否结束
    if (this.playerHands[playerIndex].length === 0) {
      this.finishGame(playerIndex);
      return this.getGameState();
    }
    
    // 轮到下一位玩家
    this.currentPlayer = (playerIndex + 1) % 4;
    
    // 跳过已出完牌的玩家
    while (this.playerHands[this.currentPlayer].length === 0) {
      this.currentPlayer = (this.currentPlayer + 1) % 4;
    }
    
    return this.getGameState();
  }

  // 结束游戏
  finishGame(winnerIndex) {
    this.gameStatus = 'finished';
    this.finishedAt = new Date();
    
    // 计算得分
    const scores = this.calculateScores(winnerIndex);
    
    Logger.gameLog(this.roomCode, '游戏结束', {
      winner: this.players[winnerIndex].userId,
      scores,
      duration: this.finishedAt - this.startedAt
    });
    
    return {
      winner: this.players[winnerIndex],
      scores,
      playHistory: this.playHistory
    };
  }

  // 计算得分
  calculateScores(winnerIndex) {
    const scores = {};
    
    for (let i = 0; i < 4; i++) {
      const isWinner = i === winnerIndex;
      const score = CardUtils.calculateScores(this.playerHands[i], isWinner);
      scores[this.players[i].userId] = score;
    }
    
    return scores;
  }

  // 获取游戏状态
  getGameState() {
    return {
      roomCode: this.roomCode,
      players: this.players,
      playerHands: this.playerHands,
      currentPlayer: this.currentPlayer,
      currentSuit: this.currentSuit,
      playHistory: this.playHistory.slice(-10), // 最近10条记录
      gameStatus: this.gameStatus,
      startedAt: this.startedAt,
      finishedAt: this.finishedAt
    };
  }

  // 获取玩家视角的游戏状态（隐藏其他玩家手牌）
  getPlayerGameState(playerIndex) {
    const gameState = this.getGameState();
    
    // 隐藏其他玩家手牌数量
    gameState.playerHands = gameState.playerHands.map((hand, index) => {
      if (index === playerIndex) {
        return hand; // 自己的手牌完全显示
      } else {
        return Array(hand.length).fill('?'); // 其他玩家只显示牌数
      }
    });
    
    return gameState;
  }

  // 跳过回合（当玩家无牌可出时）
  skipTurn(playerIndex) {
    if (playerIndex !== this.currentPlayer) {
      throw new Error('不是当前玩家的回合');
    }
    
    // 检查玩家是否真的无牌可出
    const playableCards = CardUtils.getPlayableCards(
      this.playerHands[playerIndex],
      this.currentSuit,
      this.playHistory.length === 0
    );
    
    if (playableCards.length > 0) {
      throw new Error('玩家有牌可出，不能跳过');
    }
    
    // 记录跳过
    this.playHistory.push({
      playerIndex,
      playerId: this.players[playerIndex].userId,
      cards: [],
      action: 'skip',
      timestamp: new Date()
    });
    
    Logger.gameLog(this.roomCode, '玩家跳过回合', { playerIndex });
    
    // 轮到下一位玩家
    this.currentPlayer = (playerIndex + 1) % 4;
    
    // 跳过已出完牌的玩家
    while (this.playerHands[this.currentPlayer].length === 0) {
      this.currentPlayer = (this.currentPlayer + 1) % 4;
    }
    
    return this.getGameState();
  }
}

module.exports = GameEngine;