export enum EPages {
  Title,
  About,
  Projects,
}
export let CurrentPage = EPages.Title;

export interface ProjectData {
  title: string;
  year_start: number;
  year_end: number;
  preview: string;
  short_description: string;
  description: string;
  features: Array<string>;
  tech_stack: Array<string>;
  link: string;
  link_deployement: string;
  image: Array<string>;
  job: boolean;
}
