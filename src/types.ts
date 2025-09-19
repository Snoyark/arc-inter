export type Size = {
  width: number;
  height: number;
}

export type Hotspot = {
  id: string;
  width: number;
  height: number;
  label: string;
  style: string;
  defaultOpen: boolean;
  textColor: string;
  bgColor: string;
  x: number;
  y: number;
}

export type PageContext = {
  url: string;
  title: string;
  description: string;
  width: number;
  height: number;
  language: string;
}

export type PanAndZoom = {
  enabled: boolean;
}

export type ImageStep = {
  id: string;
  type: "IMAGE";
  url: string;
  originalImageUrl: string;
  blurhash: string;
  hasHTML: boolean;
  size: Size;
  hotspots: Hotspot[];
  pageContext: PageContext;
  panAndZoom?: PanAndZoom;
  assetId?: string;
}

export type ChapterStep = {
  id: string;
  type: "CHAPTER";
  title: string;
  subtitle: string;
  theme: string;
  textAlign: string;
  showPreviewImage: boolean;
  showLogo: boolean;
  paths: {
    id: string;
    buttonText: string;
    buttonColor: string;
    buttonTextColor: string;
    pathType: string;
  }[]
}

export type VideoStep = {
  id: string;
  type: "VIDEO";
  url: string;
  startTimeFrac: number;
  endTimeFrac: number;
  playbackRate: number;
  duration: number;
  videoProcessing: boolean;
  muted: boolean;
  videoThumbnailUrl: string;
  size: Size;
  assetId: string;
}

export type ArcadeStep = ImageStep | VideoStep | ChapterStep;

export type ArcadeFlow = {
  name: string;
  useCase: string;
  steps: ArcadeStep[];
}