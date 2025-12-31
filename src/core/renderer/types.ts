export interface RenderOptions {
  width?: number;
  height?: number;
  container?: HTMLElement;
}

export interface RenderResult {
  svg: string;
  width: number;
  height: number;
}
