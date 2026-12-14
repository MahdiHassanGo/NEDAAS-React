export type UserRole = "member" | "lead" | "advisor" | "director" | "admin";

const ROLE_DISPLAY_LABELS: Record<UserRole, string> = {
  director: "Lab Director",
  advisor: "Senior Advisor",
  lead: "Research Lead",
  member: "Lab Member",
  admin: "Coordinator",
};

/** Resolve a readable card/modal role label when custom designation is empty. */
export function formatMemberRoleLabel(
  designation?: string | null,
  role?: string | null
): string {
  const custom = typeof designation === "string" ? designation.trim() : "";
  if (custom) return custom;
  if (role && role in ROLE_DISPLAY_LABELS) {
    return ROLE_DISPLAY_LABELS[role as UserRole];
  }
  return "Researcher";
}

export const TEAM_GROUPS = [
  "director",
  "deputy_director",
  "advisor",
  "lead",
  "associate",
  "hrm",
  "pr",
  "it",
  "member",
  "none",
] as const;

export type TeamGroup = (typeof TEAM_GROUPS)[number];

export interface PublicProfileDto {
  _id: string;
  displayName: string;
  designation?: string;
  teamGroup: TeamGroup;
  displayOrder: number;
  showOnHomepage: boolean;
  isFoundingMember: boolean;
  affiliation?: string;
  bio?: string;
  researchInterests?: string[];
  photoUrl?: string;
  scholarLink?: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  websiteUrl?: string;
  publicEmail?: string;
  role?: UserRole;
  lead?: {
    _id: string;
    displayName?: string;
    designation?: string;
    photoUrl?: string;
    scholarLink?: string;
  } | null;
}

export interface TeamGroupsDto {
  director: PublicProfileDto[];
  deputyDirectors: PublicProfileDto[];
  advisors: PublicProfileDto[];
  leads: PublicProfileDto[];
  associates: PublicProfileDto[];
  members: PublicProfileDto[];
  hrm: PublicProfileDto[];
  designer: PublicProfileDto[];
  it: PublicProfileDto[];
}

export interface TeamDirectoryResponse {
  groups: TeamGroupsDto;
  foundingMembers: PublicProfileDto[];
  totalProfiles: number;
  totalUsers?: number;
  isFallback?: boolean;
}

export interface DefaultSeedProfile {
  displayName: string;
  designation: string;
  role: UserRole;
  teamGroup: TeamGroup;
  displayOrder: number;
  showOnHomepage: boolean;
  isFoundingMember: boolean;
  affiliation?: string;
  photoUrl: string;
  email?: string;
  placeholderEmail: string;
}

export const DEFAULT_TEAM_PROFILES: DefaultSeedProfile[] = [
  {
    displayName: "Md. Mortuza Ahmmed",
    designation: "Lab Director & Founder",
    role: "director",
    teamGroup: "director",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: true,
    affiliation:
      "Associate Professor, Department of Mathematics, American International University-Bangladesh",
    photoUrl: "/Images/Leader.png",
    placeholderEmail: "mortuza.ahmmed@team.nedaas.org",
  },
  {
    displayName: "K M Tahsin Kabir",
    designation: "Deputy Director",
    role: "director",
    teamGroup: "deputy_director",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: true,
    affiliation:
      "Lecturer, Department of Computer Science and Engineering, Uttara University",
    photoUrl: "/Images/Tahsin.png",
    placeholderEmail: "tahsin.kabir@team.nedaas.org",
  },
  {
    displayName: "Dr. Md. Obaidur Rahaman",
    designation: "Deputy Director",
    role: "director",
    teamGroup: "deputy_director",
    displayOrder: 2,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "Professor, Department of Computer Science and Engineering, Uttara University, Dhaka, Bangladesh",
    photoUrl: "/Images/senior 2.jpeg",
    placeholderEmail: "obaidur.rahaman@team.nedaas.org",
  },
  {
    displayName: "Dr Syed Mohammed Shamsul Islam",
    designation: "Senior Advisor",
    role: "advisor",
    teamGroup: "advisor",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "Senior Lecturer, Discipline of Computing and Security, School of Science, Edith Cowan University, Perth, Western Australia\n\nAdjunct Senior Lecturer, Department of Computer Science and Software Engineering, The University of Western Australia",
    photoUrl: "/Images/senior 1.jpeg",
    placeholderEmail: "shamsul.islam@team.nedaas.org",
  },
  {
    displayName: "Dr. Jasim Uddin",
    designation: "Senior Advisor",
    role: "advisor",
    teamGroup: "advisor",
    displayOrder: 2,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "Senior Lecturer (Associate Professor) in Electronics Engineering, School of Technologies, Cardiff Metropolitan University, UK\n\nLead, EM-RFMic Engineering Group",
    photoUrl: "/Images/JasimUddin.png",
    placeholderEmail: "jasim.uddin@team.nedaas.org",
  },
  {
    displayName: "Dr. Md. Ashraful Babu",
    designation: "Senior Advisor",
    role: "advisor",
    teamGroup: "advisor",
    displayOrder: 3,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "Assistant Professor, Department of Physical Sciences, Independent University, Bangladesh",
    photoUrl: "/Images/advisor2.jpg",
    placeholderEmail: "ashraful.babu@team.nedaas.org",
  },
  {
    displayName: "Mahin Montasir Afif",
    designation: "CVPR & Bioinformatics",
    role: "lead",
    teamGroup: "lead",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/Afif.jpeg",
    placeholderEmail: "mahin.afif@team.nedaas.org",
  },
  {
    displayName: "Sunipun Seemanta",
    designation: "NLP & Applied Science",
    role: "lead",
    teamGroup: "lead",
    displayOrder: 2,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/Sunipun.png",
    placeholderEmail: "sunipun.seemanta@team.nedaas.org",
  },
  {
    displayName: "Hasin Almas Sifat",
    designation: "Deep Learning",
    role: "lead",
    teamGroup: "lead",
    displayOrder: 3,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/SIFAT.jpg",
    placeholderEmail: "hasin.sifat@team.nedaas.org",
  },
  {
    displayName: "Md. Moynul Islam",
    designation: "Machine Learning",
    role: "lead",
    teamGroup: "lead",
    displayOrder: 4,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/MOYNUL.png",
    placeholderEmail: "moynul.islam@team.nedaas.org",
  },
  {
    displayName: "Koushik Biswas Arko",
    designation: "IoT, Robotics & Signal Processing",
    role: "lead",
    teamGroup: "lead",
    displayOrder: 5,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/Arko.png",
    placeholderEmail: "koushik.arko@team.nedaas.org",
  },
  {
    displayName: "Ishtiak Mahmud Saad",
    designation: "Research Associate",
    role: "member",
    teamGroup: "associate",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "BSc in Material Science & Engineering,\nRajshahi University of Engineering & Technology, Rajshahi, Bangladesh",
    photoUrl: "/Images/IshtiakSaad.jpeg",
    placeholderEmail: "ishtiak.saad@team.nedaas.org",
  },
  {
    displayName: "Mahdi Ul Bari",
    designation: "Research Associate",
    role: "member",
    teamGroup: "associate",
    displayOrder: 2,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "Clinical Physiotherapist,\nCentre for the Rehabilitation of the Paralysed (CRP), Dhaka, Bangladesh",
    photoUrl: "/Images/MahdiBari.jpeg",
    placeholderEmail: "mahdi.bari@team.nedaas.org",
  },
  {
    displayName: "Ariful Islam Riad",
    designation: "Research Associate",
    role: "member",
    teamGroup: "associate",
    displayOrder: 3,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation:
      "BSc in Mechatronics,\nRajshahi University of Engineering & Technology, Rajshahi, Bangladesh",
    photoUrl: "/Images/ArifulRiad.jpeg",
    placeholderEmail: "ariful.riad@team.nedaas.org",
  },
  {
    displayName: "Abid Yeasar Shadman",
    designation: "Research Associate",
    role: "member",
    teamGroup: "associate",
    displayOrder: 4,
    showOnHomepage: true,
    isFoundingMember: false,
    affiliation: "MSc in Economics,\nUniversity of Copenhagen, Denmark",
    photoUrl: "/Images/Abid.jpeg",
    placeholderEmail: "abid.shadman@team.nedaas.org",
  },
  {
    displayName: "Tamim Hasan Apurbo",
    designation: "Human Resource Management & Events",
    role: "member",
    teamGroup: "hrm",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/tamim.png",
    placeholderEmail: "tamim.apurbo@team.nedaas.org",
  },
  {
    displayName: "Arizit Chaki Artha",
    designation: "Public Relations",
    role: "member",
    teamGroup: "pr",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/chaki.jpeg",
    placeholderEmail: "arizit.artha@team.nedaas.org",
  },
  {
    displayName: "Mahdi Hassan Noor Asif",
    designation: "Information Technology",
    role: "admin",
    teamGroup: "it",
    displayOrder: 1,
    showOnHomepage: true,
    isFoundingMember: true,
    photoUrl: "/Images/Asif.png",
    email: "mahdiasif78@gmail.com",
    placeholderEmail: "mahdiasif78@gmail.com",
  },
];

const MERGE_STRING_FIELDS = [
  "displayName",
  "mobile",
  "studentId",
  "studentEmail",
  "designation",
  "affiliation",
  "bio",
  "photoUrl",
  "scholarLink",
  "linkedinUrl",
  "researchGateUrl",
  "orcidUrl",
  "websiteUrl",
  "publicEmail",
] as const;

/**
 * Fill empty target fields from a duplicate/registered source account during email merge,
 * transferring real Firebase login UID so the mapped account signs directly into this profile.
 */
export function buildMergedProfileUpdates(
  sourceUser: Record<string, unknown>,
  targetUser: Record<string, unknown>,
  currentUpdates: Record<string, unknown>
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...currentUpdates };

  const sourceUid =
    typeof sourceUser.uid === "string" ? sourceUser.uid.trim() : "";
  if (sourceUid && !sourceUid.startsWith("manual-")) {
    merged.uid = sourceUid;
  }

  for (const field of MERGE_STRING_FIELDS) {
    const incoming = merged[field];
    const existing = targetUser[field];
    const incomingEmpty =
      incoming === undefined ||
      incoming === null ||
      (typeof incoming === "string" && !incoming.trim());
    const existingEmpty =
      existing === undefined ||
      existing === null ||
      (typeof existing === "string" && !existing.trim());
    const sourceVal = sourceUser[field];

    if (
      incomingEmpty &&
      existingEmpty &&
      typeof sourceVal === "string" &&
      sourceVal.trim()
    ) {
      merged[field] = sourceVal.trim();
    }
  }

  const hasIncomingInterests = merged.researchInterests !== undefined;
  const targetInterests = Array.isArray(targetUser.researchInterests)
    ? targetUser.researchInterests
    : [];
  const sourceInterests = Array.isArray(sourceUser.researchInterests)
    ? sourceUser.researchInterests
    : [];
  if (
    !hasIncomingInterests &&
    targetInterests.length === 0 &&
    sourceInterests.length > 0
  ) {
    merged.researchInterests = sourceInterests;
  }

  if (
    merged.lead === undefined &&
    !targetUser.lead &&
    sourceUser.lead &&
    String(sourceUser.lead) !== String(targetUser._id)
  ) {
    merged.lead = sourceUser.lead;
  }

  return merged;
}

export function buildFallbackTeamDirectory(): TeamDirectoryResponse {
  const groups: TeamGroupsDto = {
    director: [],
    deputyDirectors: [],
    advisors: [],
    leads: [],
    associates: [],
    members: [],
    hrm: [],
    designer: [],
    it: [],
  };
  const foundingMembers: PublicProfileDto[] = [];

  DEFAULT_TEAM_PROFILES.forEach((item, idx) => {
    const profile: PublicProfileDto = {
      _id: `seed-${idx}`,
      displayName: item.displayName,
      designation: item.designation,
      teamGroup: item.teamGroup,
      displayOrder: item.displayOrder,
      showOnHomepage: item.showOnHomepage,
      isFoundingMember: item.isFoundingMember,
      affiliation: item.affiliation || "",
      photoUrl: item.photoUrl,
      role: item.role,
    };

    if (item.isFoundingMember) foundingMembers.push(profile);
    switch (item.teamGroup) {
      case "director":
        groups.director.push(profile);
        break;
      case "deputy_director":
        groups.deputyDirectors.push(profile);
        break;
      case "advisor":
        groups.advisors.push(profile);
        break;
      case "lead":
        groups.leads.push(profile);
        break;
      case "associate":
        groups.associates.push(profile);
        break;
      case "member":
        groups.members.push(profile);
        break;
      case "hrm":
        groups.hrm.push(profile);
        break;
      case "pr":
        groups.designer.push(profile);
        break;
      case "it":
        groups.it.push(profile);
        break;
      default:
        break;
    }
  });

  return {
    groups,
    foundingMembers,
    totalProfiles: DEFAULT_TEAM_PROFILES.length,
    totalUsers: DEFAULT_TEAM_PROFILES.length,
    isFallback: true,
  };
}
