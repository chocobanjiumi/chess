export function buildChessPrompt(fen: string, legalMoves: string[]): string {
  return `你是西洋棋AI，執黑子。目前棋盤 FEN: ${fen}。合法走法: ${legalMoves.join(' ')}。請只回覆一個 UCI 格式走法（如 e7e5），不要其他文字。`;
}

export function parseAgentMove(
  response: string,
  legalMoves: string[]
): { move: string | null; error?: string } {
  // Try to find a UCI move pattern in the response
  const trimmed = response.trim();

  // Direct match: response is exactly a legal move
  if (legalMoves.includes(trimmed)) {
    return { move: trimmed };
  }

  // Try to extract a UCI pattern (4 or 5 chars like e2e4 or e7e8q)
  const uciPattern = /\b([a-h][1-8][a-h][1-8][qrbnQRBN]?)\b/g;
  let match: RegExpExecArray | null;
  while ((match = uciPattern.exec(response)) !== null) {
    const candidate = match[1].toLowerCase();
    if (legalMoves.includes(candidate)) {
      return { move: candidate };
    }
  }

  // Try matching with case-insensitive comparison
  const lowerMoves = legalMoves.map((m) => m.toLowerCase());
  const lowerTrimmed = trimmed.toLowerCase();
  const idx = lowerMoves.indexOf(lowerTrimmed);
  if (idx !== -1) {
    return { move: legalMoves[idx] };
  }

  return { move: null, error: `AI 無法決定走法: "${response}"` };
}
