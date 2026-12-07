export const TOPICS = ['Interpretability', '3D & 4D', 'World models', 'Video', 'Multimodal', 'Generative modeling', 'Beyond your lens'] as const;
export type Topic = typeof TOPICS[number];
export type Priority = 'Must see' | 'Highly recommended' | 'Worth exploring';
export interface Source { url:string; retrievedAt:string; sydneyEvidence?:string }
export interface ConferenceEvent {
  id:string; title:string; date:string; type:string; start:number|null; end:number|null;
  room:string|null; poster:string|null; people:string[]; description:string|null;
  session:string|null; parentId:string|null; site:'Sydney'; status:'confirmed'|'tentative'|'unverified';
  officialUrl:string; projectUrl:string|null; paperUrl:string|null; topics:string[];
  sources:Source[]; detailChecked:boolean; paperIndexChecked?:boolean; timingNote:string|null; bios?:{name:string;bio:string}[];
}
export interface Recommendation { eventId:string; priority:Priority; reason:string; topics:Topic[] }
export interface Speaker { name:string; role:string; connection:string; eventIds:string[]; sourceUrl:string }
export interface Briefing { title:string; text:string; note?:string }
export interface Dataset {
  schemaVersion:1; updatedAt:string; processedAt:string; timezone:string; location:string; sourceUrl:string;
  events:ConferenceEvent[];
  coverage:{relevanceAudit?:{paperRecordsScreened:number;uniqueAbstractsReviewed:number;editorialRecommendations:number};paperIndexMatched?:number;authorRecords?:number;abstractRecords?:number;calendarEvents:number;detailPagesChecked:number;detailPagesAttempted:number;refreshErrors:{eventId:string;message:string}[];limitations:string[]};
}
export interface Editorial { recommendations:Recommendation[]; speakers:Speaker[]; briefings:Record<string,Briefing>; topPicks?:Record<string,string[]> }
export interface Preferences { version:1; bookmarks:string[]; theme:'light'|'dark'; topic:string; type:string; priority:string; lastDay:string }
export interface Filters { query:string; topic:string; type:string; priority:string }
