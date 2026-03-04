import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

interface Piece {
  shape: number[][];
  color: string;
  x: number;
  y: number;
}

const TETROMINOES = [
  { shape: [[1, 1, 1, 1]], color: '#00F5FF' },             // I - cyan
  { shape: [[1, 1], [1, 1]], color: '#FFD700' },           // O - yellow
  { shape: [[0, 1, 0], [1, 1, 1]], color: '#CC00FF' },     // T - purple
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#00FF7F' },     // S - green
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#FF4444' },     // Z - red
  { shape: [[1, 0, 0], [1, 1, 1]], color: '#4488FF' },     // J - blue
  { shape: [[0, 0, 1], [1, 1, 1]], color: '#FF8C00' },     // L - orange
];

// Points per lines cleared, multiplied by current level
const LINE_SCORES = [0, 100, 300, 500, 800];

@Component({
  selector: 'app-tetris',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tetris.component.html',
  styleUrls: ['./tetris.component.css'],
})
export class TetrisComponent implements OnInit, OnDestroy {
  board: string[][] = [];
  displayBoard: string[][] = [];
  nextPieceBoard: string[][] = [];
  currentPiece: Piece | null = null;
  nextPiece: Piece | null = null;

  score = 0;
  level = 1;
  lines = 0;
  gameOver = false;
  paused = false;
  gameStarted = false;

  private gameInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.board = this.createEmptyBoard();
    this.displayBoard = this.createEmptyBoard();
    this.nextPieceBoard = Array.from({ length: 4 }, () => Array(4).fill(''));
  }

  ngOnDestroy(): void {
    this.stopLoop();
  }

  private createEmptyBoard(): string[][] {
    return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(''));
  }

  startGame(): void {
    this.board = this.createEmptyBoard();
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.gameOver = false;
    this.paused = false;
    this.gameStarted = true;
    this.nextPiece = this.createRandomPiece();
    this.spawnPiece();
    this.startLoop();
  }

  private createRandomPiece(): Piece {
    const t = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
    return {
      shape: t.shape.map(row => [...row]),
      color: t.color,
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(t.shape[0].length / 2),
      y: 0,
    };
  }

  private spawnPiece(): void {
    this.currentPiece = this.nextPiece!;
    this.currentPiece.x =
      Math.floor(BOARD_WIDTH / 2) - Math.floor(this.currentPiece.shape[0].length / 2);
    this.currentPiece.y = 0;
    this.nextPiece = this.createRandomPiece();
    this.refreshNextPieceBoard();

    if (this.hasCollision(this.currentPiece, 0, 0)) {
      this.gameOver = true;
      this.stopLoop();
    }
    this.refreshDisplayBoard();
  }

  private startLoop(): void {
    this.stopLoop();
    const speed = Math.max(80, 550 - (this.level - 1) * 50);
    this.gameInterval = setInterval(() => this.tick(), speed);
  }

  private stopLoop(): void {
    if (this.gameInterval !== null) {
      clearInterval(this.gameInterval);
      this.gameInterval = null;
    }
  }

  private tick(): void {
    if (!this.currentPiece || this.paused || this.gameOver) return;

    if (!this.hasCollision(this.currentPiece, 0, 1)) {
      this.currentPiece.y++;
    } else {
      this.lockPiece();
      this.clearLines();
      this.spawnPiece();
    }
    this.refreshDisplayBoard();
  }

  private hasCollision(
    piece: Piece,
    dx: number,
    dy: number,
    shape: number[][] = piece.shape
  ): boolean {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nx = piece.x + c + dx;
        const ny = piece.y + r + dy;
        if (nx < 0 || nx >= BOARD_WIDTH || ny >= BOARD_HEIGHT) return true;
        if (ny >= 0 && this.board[ny][nx] !== '') return true;
      }
    }
    return false;
  }

  private lockPiece(): void {
    if (!this.currentPiece) return;
    for (let r = 0; r < this.currentPiece.shape.length; r++) {
      for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
        if (this.currentPiece.shape[r][c]) {
          const y = this.currentPiece.y + r;
          const x = this.currentPiece.x + c;
          if (y >= 0 && y < BOARD_HEIGHT) {
            this.board[y][x] = this.currentPiece.color;
          }
        }
      }
    }
  }

  private clearLines(): void {
    let cleared = 0;
    for (let r = BOARD_HEIGHT - 1; r >= 0; r--) {
      if (this.board[r].every(cell => cell !== '')) {
        this.board.splice(r, 1);
        this.board.unshift(Array(BOARD_WIDTH).fill(''));
        cleared++;
        r++; // re-examine the same row index after rows shift down
      }
    }
    if (cleared > 0) {
      this.lines += cleared;
      this.score += LINE_SCORES[Math.min(cleared, 4)] * this.level;
      const newLevel = Math.floor(this.lines / 10) + 1;
      if (newLevel !== this.level) {
        this.level = newLevel;
        this.startLoop(); // restart interval with updated speed
      }
    }
  }

  private getGhostY(): number {
    if (!this.currentPiece) return 0;
    const piece = this.currentPiece;
    let gy = piece.y;
    while (!this.hasCollision({ ...piece, y: gy + 1 }, 0, 0)) {
      gy++;
    }
    return gy;
  }

  private refreshDisplayBoard(): void {
    const display = this.board.map(row => [...row]);
    if (this.currentPiece) {
      const gy = this.getGhostY();
      // Draw ghost piece (shadow)
      for (let r = 0; r < this.currentPiece.shape.length; r++) {
        for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
          if (!this.currentPiece.shape[r][c]) continue;
          const row = gy + r;
          const col = this.currentPiece.x + c;
          if (row >= 0 && row < BOARD_HEIGHT && !display[row][col]) {
            display[row][col] = 'ghost';
          }
        }
      }
      // Draw active piece on top
      for (let r = 0; r < this.currentPiece.shape.length; r++) {
        for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
          if (!this.currentPiece.shape[r][c]) continue;
          const row = this.currentPiece.y + r;
          const col = this.currentPiece.x + c;
          if (row >= 0 && row < BOARD_HEIGHT) {
            display[row][col] = this.currentPiece.color;
          }
        }
      }
    }
    this.displayBoard = display;
  }

  private refreshNextPieceBoard(): void {
    const board: string[][] = Array.from({ length: 4 }, () => Array(4).fill(''));
    if (this.nextPiece) {
      const oy = Math.floor((4 - this.nextPiece.shape.length) / 2);
      const ox = Math.floor((4 - this.nextPiece.shape[0].length) / 2);
      for (let r = 0; r < this.nextPiece.shape.length; r++) {
        for (let c = 0; c < this.nextPiece.shape[r].length; c++) {
          if (this.nextPiece.shape[r][c]) {
            board[oy + r][ox + c] = this.nextPiece.color;
          }
        }
      }
    }
    this.nextPieceBoard = board;
  }

  private rotateCW(shape: number[][]): number[][] {
    const rows = shape.length;
    const cols = shape[0].length;
    return Array.from({ length: cols }, (_, c) =>
      Array.from({ length: rows }, (_, r) => shape[rows - 1 - r][c])
    );
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.gameStarted || this.gameOver) return;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.moveHorizontal(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.moveHorizontal(1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.softDrop();
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.rotate();
        break;
      case ' ':
        event.preventDefault();
        if (!this.paused) this.hardDrop();
        break;
      case 'p':
      case 'P':
        this.togglePause();
        break;
    }
  }

  moveHorizontal(dx: number): void {
    if (!this.currentPiece || this.paused) return;
    if (!this.hasCollision(this.currentPiece, dx, 0)) {
      this.currentPiece.x += dx;
      this.refreshDisplayBoard();
    }
  }

  softDrop(): void {
    if (!this.currentPiece || this.paused) return;
    if (!this.hasCollision(this.currentPiece, 0, 1)) {
      this.currentPiece.y++;
      this.score += 1;
    } else {
      this.lockPiece();
      this.clearLines();
      this.spawnPiece();
    }
    this.refreshDisplayBoard();
  }

  hardDrop(): void {
    if (!this.currentPiece || this.paused) return;
    const gy = this.getGhostY();
    this.score += (gy - this.currentPiece.y) * 2;
    this.currentPiece.y = gy;
    this.lockPiece();
    this.clearLines();
    this.spawnPiece();
    this.refreshDisplayBoard();
  }

  rotate(): void {
    if (!this.currentPiece || this.paused) return;
    const rotated = this.rotateCW(this.currentPiece.shape);
    // Wall-kick: try offsets 0, -1, +1, -2, +2
    const kicks = [0, -1, 1, -2, 2];
    for (const kick of kicks) {
      if (!this.hasCollision(this.currentPiece, kick, 0, rotated)) {
        this.currentPiece.shape = rotated;
        this.currentPiece.x += kick;
        this.refreshDisplayBoard();
        return;
      }
    }
  }

  togglePause(): void {
    if (!this.gameStarted || this.gameOver) return;
    this.paused = !this.paused;
    if (this.paused) {
      this.stopLoop();
    } else {
      this.startLoop();
    }
  }

  trackByIndex(index: number): number {
    return index;
  }
}
