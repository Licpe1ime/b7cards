// 卡牌工具类 - 憋7游戏核心逻辑
class CardUtils {
  constructor() {
    this.suits = ['S', 'H', 'D', 'C']; // 黑桃、红心、方块、梅花
    this.ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    this.deck = this.generateDeck();
  }

  // 生成一副完整的扑克牌
  generateDeck() {
    const deck = [];
    for (const suit of this.suits) {
      for (const rank of this.ranks) {
        deck.push(suit + rank);
      }
    }
    return deck;
  }

  // 洗牌算法
  shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // 发牌（4人游戏，每人13张）
  dealCards() {
    const shuffledDeck = this.shuffleDeck(this.deck);
    const players = [[], [], [], []];
    
    for (let i = 0; i < 52; i++) {
      players[i % 4].push(shuffledDeck[i]);
    }
    
    return players;
  }

  // 验证出牌合法性
  validatePlay(playedCards, currentSuit, isFirstPlay) {
    if (!playedCards || playedCards.length === 0) {
      return { valid: false, reason: '必须出牌' };
    }

    // 检查是否为7（首轮必须出黑桃7）
    if (isFirstPlay) {
      const hasSpade7 = playedCards.some(card => card === 'S7');
      if (!hasSpade7) {
        return { valid: false, reason: '首轮必须出黑桃7' };
      }
    }

    // 检查花色一致性
    const firstCardSuit = playedCards[0].charAt(0);
    const allSameSuit = playedCards.every(card => card.charAt(0) === firstCardSuit);
    
    if (!allSameSuit) {
      return { valid: false, reason: '所有牌必须同花色' };
    }

    // 检查是否跟花色
    if (currentSuit && firstCardSuit !== currentSuit) {
      // 检查是否有当前花色的牌
      // 如果没有，可以出其他花色
      return { valid: true, reason: '无当前花色牌，可出其他花色' };
    }

    return { valid: true, reason: '出牌合法' };
  }

  // 获取牌的点数（用于计分）
  getCardValue(card) {
    const rank = card.substring(1);
    switch (rank) {
      case 'A': return 1;
      case '2': return 2;
      case '3': return 3;
      case '4': return 4;
      case '5': return 5;
      case '6': return 6;
      case '7': return 7;
      case '8': return 8;
      case '9': return 9;
      case '10': return 10;
      case 'J': return 11;
      case 'Q': return 12;
      case 'K': return 13;
      default: return 0;
    }
  }

  // 计算玩家得分
  calculateScores(playerCards, isWinner) {
    let score = 0;
    
    // 获胜者得分为剩余牌的点数总和
    if (isWinner) {
      score = playerCards.reduce((sum, card) => sum + this.getCardValue(card), 0);
    } else {
      // 失败者得分为负的剩余牌点数总和
      score = -playerCards.reduce((sum, card) => sum + this.getCardValue(card), 0);
    }
    
    return score;
  }

  // 检查游戏是否结束（有玩家手牌为空）
  checkGameEnd(playersHands) {
    return playersHands.some(hand => hand.length === 0);
  }

  // 获取获胜玩家
  getWinner(playersHands) {
    return playersHands.findIndex(hand => hand.length === 0);
  }

  // 排序手牌（按花色和点数）
  sortHand(hand) {
    return hand.sort((a, b) => {
      const suitA = a.charAt(0);
      const suitB = b.charAt(0);
      const rankA = this.getCardValue(a);
      const rankB = this.getCardValue(b);
      
      if (suitA !== suitB) {
        return this.suits.indexOf(suitA) - this.suits.indexOf(suitB);
      }
      return rankA - rankB;
    });
  }

  // 检查玩家是否有特定花色的牌
  hasSuit(hand, suit) {
    return hand.some(card => card.charAt(0) === suit);
  }

  // 获取可出的牌列表
  getPlayableCards(hand, currentSuit, isFirstPlay) {
    if (isFirstPlay) {
      // 首轮只能出黑桃7
      return hand.filter(card => card === 'S7');
    }
    
    if (currentSuit && this.hasSuit(hand, currentSuit)) {
      // 有当前花色，必须出当前花色
      return hand.filter(card => card.charAt(0) === currentSuit);
    }
    
    // 无当前花色，可以出任意牌
    return hand;
  }
}

module.exports = new CardUtils();