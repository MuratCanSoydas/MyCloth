export interface Family {
  id: string;
  name: string;
  joinCode: string;
  createdBy: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  avatarUrl: string | null;
  joinedAt: string;
}
