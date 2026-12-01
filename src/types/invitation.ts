export type HonoreeRole = 'nt' | 'p';

export type InviteRoute = `/invite/${HonoreeRole}`;

export type ResponseChoice = 'accept' | 'decline';

export interface InvitationRecord {
  readonly name: string;
  readonly role: HonoreeRole;
  readonly route: InviteRoute;
  readonly honorificTitle: string;
}

export interface CardMessageContent {
  greeting: string;
  body: string;
  dateLabel: string;
  dateValue: string;
  locationLabel: string;
  locationValue: string;
}