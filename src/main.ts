import './style.css'

type GameState = 'idle' | 'waiting' | 'showing' | 'gameover'

class Game {
  private state: GameState = 'idle'
  private score: number = 0
  private currentLetter: 'A' | 'B' | null = null
  private showTimeout: ReturnType<typeof setTimeout> | null = null
  private responseTimeout: ReturnType<typeof setTimeout> | null = null

  private readonly letterSquare = document.getElementById('letter-square')! as HTMLElement
  private readonly messageEl = document.getElementById('message')!
  private readonly scoreEl = document.getElementById('score')!
  private readonly startBtn = document.getElementById('start-btn')!
  private readonly progressBar = document.getElementById('progress-bar')!
  private readonly progressContainer = document.querySelector('.progress-container')! as HTMLElement
  private readonly feedbackContainer = document.getElementById('feedback-container')!

  constructor() {
    this.startBtn.addEventListener('click', () => this.start())
    document.addEventListener('keydown', (e) => this.handleKeyPress(e))
  }

  private randomLetter(): 'A' | 'B' {
    return Math.random() < 0.5 ? 'A' : 'B'
  }

  private randomDelay(min: number, max: number): number {
    return Math.random() * (max - min) + min
  }

  private updateUI() {
    this.scoreEl.textContent = this.score.toString()

    switch (this.state) {
      case 'idle':
        this.letterSquare.textContent = ''
        this.messageEl.textContent = 'Press Start or Space to play'
        this.startBtn.textContent = 'Start Game'
        this.startBtn.style.transition = ''
        this.startBtn.style.opacity = '1'
        this.startBtn.style.pointerEvents = 'auto'
        this.letterSquare.style.transition = ''
        this.letterSquare.classList.remove('active', 'waiting')
        this.progressContainer.style.transition = ''
        this.progressContainer.classList.remove('visible')
        this.progressBar.className = 'progress-bar'
        break

      case 'waiting':
        this.letterSquare.textContent = ''
        this.messageEl.textContent = 'Get ready...'
        this.startBtn.style.transition = ''
        this.startBtn.style.opacity = '0'
        this.startBtn.style.pointerEvents = 'none'
        this.letterSquare.style.transition = ''
        this.letterSquare.classList.remove('active')
        this.letterSquare.classList.add('waiting')
        this.progressContainer.style.transition = ''
        this.progressContainer.classList.add('visible')
        this.progressBar.className = 'progress-bar'
        break

      case 'showing':
        this.letterSquare.textContent = this.currentLetter!
        this.messageEl.textContent = 'Press the key!'
        this.letterSquare.style.transition = ''
        this.letterSquare.classList.add('active')
        this.letterSquare.classList.remove('waiting')
        this.progressContainer.style.transition = ''
        this.progressContainer.classList.add('visible')
        this.progressBar.className = 'progress-bar countdown'
        break

      case 'gameover':
        this.messageEl.textContent = `Game Over! Final Score: ${this.score}. Press Space to play again`
        this.startBtn.textContent = 'Play Again'
        this.startBtn.style.transition = 'none'
        this.startBtn.style.opacity = '1'
        this.startBtn.style.pointerEvents = 'auto'
        this.letterSquare.style.transition = 'none'
        this.letterSquare.classList.remove('active', 'waiting')
        this.progressContainer.style.transition = 'none'
        this.progressContainer.classList.remove('visible')
        this.progressBar.className = 'progress-bar'
        break
    }
  }

  private clearTimers() {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout)
      this.showTimeout = null
    }
    if (this.responseTimeout) {
      clearTimeout(this.responseTimeout)
      this.responseTimeout = null
    }
  }

  private start() {
    this.clearTimers()
    this.state = 'idle'
    this.score = 0
    this.currentLetter = null
    this.updateUI()

    this.state = 'waiting'
    this.updateUI()

    const delay = this.randomDelay(1000, 5000)
    this.showTimeout = setTimeout(() => {
      this.showLetter()
    }, delay)
  }

  private showLetter() {
    this.state = 'showing'
    this.currentLetter = this.randomLetter()
    
    this.progressBar.className = 'progress-bar'
    void this.progressBar.offsetWidth
    this.progressBar.className = 'progress-bar countdown'
    
    this.updateUI()

    this.responseTimeout = setTimeout(() => {
      this.gameOver()
    }, 3000)
  }

  private handleKeyPress(e: KeyboardEvent) {
    if (e.key === ' ') {
      if (this.state === 'idle' || this.state === 'gameover') {
        this.start()
      }
      return
    }

    if (e.key !== 'a' && e.key !== 'b' && e.key !== 'A' && e.key !== 'B') {
      return
    }

    if (this.state !== 'showing') {
      if (this.state !== 'idle' && this.state !== 'gameover') {
        this.showFeedback(e.key, false)
        this.gameOver()
      }
      return
    }

    const key = e.key.toUpperCase() as 'A' | 'B'

    if (key !== this.currentLetter) {
      this.showFeedback(e.key, false)
      this.gameOver()
      return
    }

    this.showFeedback(e.key, true)
    this.score++
    this.clearTimers()
    this.state = 'waiting'
    this.updateUI()

    const delay = this.randomDelay(1000, 5000)
    this.showTimeout = setTimeout(() => {
      this.showLetter()
    }, delay)
  }

  private gameOver() {
    this.clearTimers()
    this.state = 'gameover'
    this.updateUI()
  }

  private showFeedback(key: string, correct: boolean) {
    const feedbackItem = document.createElement('div')
    feedbackItem.className = `feedback-item ${correct ? 'correct' : 'incorrect'}`
    feedbackItem.textContent = `${key.toUpperCase()} - ${correct ? '✓' : '✗'}`
    this.feedbackContainer.appendChild(feedbackItem)

    setTimeout(() => {
      feedbackItem.remove()
    }, 2000)
  }
}

new Game()
