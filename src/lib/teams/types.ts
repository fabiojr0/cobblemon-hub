export interface TeamMember {
  pokemon_name: string;
  slot_number: number;
}

export interface Team {
  id: string;
  name: string;
  created_at: string;
  members: TeamMember[];
}

export interface TeamInput {
  name: string;
  members: TeamMember[];
}
