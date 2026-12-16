export type Study='A1'|'A2'|'A3'|'A4'|'A5';
export interface WaveOptions {
 study?: Study;
 up: string; down: string;
 preserveTitleMarkup?: boolean;
 background: string; deep: string; mid: string; crest: string; accent: string; blend: 'additive' | 'alpha';
 title1: string; title2: string; caption: string; next: string;
 labels: [string, string, string, string];
}
export interface WaveInstance {
 update(options?: Partial<WaveOptions>): void;
 setMotion(paused: boolean, reduced: boolean): void;
 destroy(): void;
}
export function mount(root: HTMLElement, options: WaveOptions): WaveInstance;
