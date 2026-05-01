export type BlockType = "heading" | "text" | "button" | "image";

export type EditableBlock = {
  id: string;
  type: BlockType;
  className: string;
  content: string;
  styles: {
    fontSize: number;
    color: string;
    background: string;
    radius: number;
  };
};

export type SiteSection = {
  id: string;
  name: string;
  className: string;
  blocks: EditableBlock[];
};

export type SiteProfile = {
  initials: string;
  month: string;
  day: string;
};

export type SiteRecord = {
  id: string;
  domain: string;
  profile: SiteProfile;
  sections: SiteSection[];
  html: string;
  updatedAt: string;
};
