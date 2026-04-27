export function interpolateColor(color1: string, color2: string, factor: number): string {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  if (!c1 || !c2) return color1;

  const r = Math.round(c1.r + (c2.r - c1.r) * factor);
  const g = Math.round(c1.g + (c2.g - c1.g) * factor);
  const b = Math.round(c1.b + (c2.b - c1.b) * factor);

  return rgbToHex(r, g, b);
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function getHeatmapColor(value: number): string {
  // value: 0-1
  const colors = [
    '#000033',
    '#0000ff',
    '#00ffff',
    '#00ff00',
    '#ffff00',
    '#ff8800',
    '#ff0000',
  ];

  const index = Math.min(Math.floor(value * (colors.length - 1)), colors.length - 2);
  const localFactor = value * (colors.length - 1) - index;

  return interpolateColor(colors[index], colors[index + 1], localFactor);
}

export function getCongestionColor(congestion: number): string {
  if (congestion < 0.2) return '#00ff00';
  if (congestion < 0.4) return '#88ff00';
  if (congestion < 0.6) return '#ffff00';
  if (congestion < 0.8) return '#ff8800';
  return '#ff0000';
}

export function getAlgorithmColor(algorithm: string): string {
  const colors: Record<string, string> = {
    bfs: '#00f3ff',
    dfs: '#bc13fe',
    dijkstra: '#0aff0a',
    astar: '#ff00ff',
    'bidirectional-bfs': '#ff8800',
    greedy: '#ffff00',
    'bellman-ford': '#ff4444',
    jps: '#00ffff',
    dstar: '#ff66ff',
    'theta-star': '#66ff66',
    aco: '#ffaa00',
    genetic: '#ff66aa',
    hybrid: '#ffffff',
  };
  return colors[algorithm] ?? '#ffffff';
}

