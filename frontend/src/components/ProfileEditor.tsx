"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ExternalLink, GraduationCap, Save, Upload } from "lucide-react";
import { ResearcherSocialLogos } from "@/components/SocialBrandIcons";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  FieldLabel,
  Input,
  Textarea,
} from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthContext";
import { updateMyProfile } from "@/lib/api";
import { resizePhotoFileToDataUrl } from "@/lib/photoUpload";

export function ProfileEditor() {
  const { firebaseUser, backendUser, updateBackendUser } = useAuth();

  const [form, setForm] = useState(() => ({
    displayName: backendUser?.displayName || "",
    designation: backendUser?.designation || "",
    affiliation: backendUser?.affiliation || "",
    scholarLink: backendUser?.scholarLink || "",
    orcidUrl: backendUser?.orcidUrl || "",
    linkedinUrl: backendUser?.linkedinUrl || "",
    researchGateUrl: backendUser?.researchGateUrl || "",
    websiteUrl: backendUser?.websiteUrl || "",
    publicEmail: backendUser?.publicEmail || "",
    photoUrl: backendUser?.photoUrl || "",
    researchInterests: (backendUser?.researchInterests || []).join(", "),
    bio: backendUser?.bio || "",
    mobile: backendUser?.mobile || "",
    studentId: backendUser?.studentId || "",
    studentEmail: backendUser?.studentEmail || "",
  }));

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      const updated = await updateMyProfile(idToken, {
        displayName: form.displayName,
        designation: form.designation,
        affiliation: form.affiliation,
        scholarLink: form.scholarLink,
        orcidUrl: form.orcidUrl,
        linkedinUrl: form.linkedinUrl,
        researchGateUrl: form.researchGateUrl,
        websiteUrl: form.websiteUrl,
        publicEmail: form.publicEmail,
        photoUrl: form.photoUrl,
        researchInterests: form.researchInterests,
        bio: form.bio,
        mobile: form.mobile,
        studentId: form.studentId,
        studentEmail: form.studentEmail,
      });
      updateBackendUser(updated);
      setForm((prev) => ({
        ...prev,
        scholarLink: updated.scholarLink || prev.scholarLink,
        orcidUrl: updated.orcidUrl || prev.orcidUrl,
      }));
      setMessage("Your profile and Google Scholar link have been saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError(null);
      const dataUrl = await resizePhotoFileToDataUrl(file);
      setForm((p) => ({ ...p, photoUrl: dataUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    } finally {
      e.target.value = "";
    }
  };

  if (!backendUser) return null;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            My Researcher Profile
          </h1>
          <p className="mt-1 text-sm text-inkSecondary">
            Update your bio, Google Scholar ID, and public profile info. Changes automatically sync to the homepage, your public profile, and your publications.
          </p>
        </div>

        <LinkButton
          href={`/profile/${backendUser._id}`}
          variant="outline"
          size="sm"
          pill
        >
          <span>View Public Profile</span>
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
        </LinkButton>
      </div>

      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="prof-displayName">Full Name *</FieldLabel>
                <Input
                  id="prof-displayName"
                  required
                  value={form.displayName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, displayName: e.target.value }))
                  }
                  placeholder="Dr. / Mr. / Ms. Full Name"
                />
              </div>

              <div>
                <FieldLabel htmlFor="prof-designation">
                  Designation / Research Title
                </FieldLabel>
                <Input
                  id="prof-designation"
                  value={form.designation}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, designation: e.target.value }))
                  }
                  placeholder="e.g., Research Associate, Deep Learning Lead"
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="prof-scholar">
                Google Scholar ID or Profile URL
              </FieldLabel>
              <Input
                id="prof-scholar"
                value={form.scholarLink}
                onChange={(e) =>
                  setForm((p) => ({ ...p, scholarLink: e.target.value }))
                }
                placeholder="Paste ID (e.g. qc6CJjYAAAAJ) or https://scholar.google.com/citations?user=..."
              />
              <p className="mt-1 text-[11px] text-inkMuted">
                You only need to enter this once — all publications linked to you will automatically use it.
              </p>
            </div>

            <div>
              <FieldLabel htmlFor="prof-affiliation">
                Affiliation / Institution
              </FieldLabel>
              <Textarea
                id="prof-affiliation"
                rows={2}
                value={form.affiliation}
                onChange={(e) =>
                  setForm((p) => ({ ...p, affiliation: e.target.value }))
                }
                placeholder="University, Department, City, Country"
              />
            </div>

            <div>
              <FieldLabel htmlFor="prof-bio">Research Bio</FieldLabel>
              <Textarea
                id="prof-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Briefly describe your research focus and interests."
              />
            </div>

            <div>
              <FieldLabel htmlFor="prof-interests">
                Research Interests (comma-separated)
              </FieldLabel>
              <Input
                id="prof-interests"
                value={form.researchInterests}
                onChange={(e) =>
                  setForm((p) => ({ ...p, researchInterests: e.target.value }))
                }
                placeholder="Neural Engineering, Explainable AI, Healthcare Analytics"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="prof-orcid">ORCID ID or URL</FieldLabel>
                <Input
                  id="prof-orcid"
                  value={form.orcidUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, orcidUrl: e.target.value }))
                  }
                  placeholder="0000-0000-0000-0000 or https://orcid.org/..."
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-linkedin">LinkedIn URL</FieldLabel>
                <Input
                  id="prof-linkedin"
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, linkedinUrl: e.target.value }))
                  }
                  placeholder="https://www.linkedin.com/in/..."
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-researchgate">
                  ResearchGate URL
                </FieldLabel>
                <Input
                  id="prof-researchgate"
                  type="url"
                  value={form.researchGateUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, researchGateUrl: e.target.value }))
                  }
                  placeholder="https://www.researchgate.net/profile/..."
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-website">Personal Website</FieldLabel>
                <Input
                  id="prof-website"
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, websiteUrl: e.target.value }))
                  }
                  placeholder="https://..."
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-publicEmail">
                  Public Contact Email
                </FieldLabel>
                <Input
                  id="prof-publicEmail"
                  type="email"
                  value={form.publicEmail}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, publicEmail: e.target.value }))
                  }
                  placeholder="Optional public contact email"
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-accountEmail">
                  Assigned Account Email
                </FieldLabel>
                <Input
                  id="prof-accountEmail"
                  type="email"
                  value={backendUser.email || ""}
                  disabled
                  readOnly
                  className="cursor-not-allowed opacity-75"
                />
                <p className="mt-1 text-[11px] text-inkMuted">
                  Managed by Admin only — you can update everything else, including your photo.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <FieldLabel htmlFor="prof-photoUrl" className="mb-0">
                  Profile Photo (Upload or URL / `/Images/...`)
                </FieldLabel>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surfaceSubtle px-2.5 py-1 text-xs font-medium text-inkSecondary hover:border-midTeal/40 hover:text-ink">
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {form.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, photoUrl: "" }))}
                      className="text-xs text-inkMuted hover:text-ink"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <Input
                id="prof-photoUrl"
                value={form.photoUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, photoUrl: e.target.value }))
                }
                placeholder="/Images/Asif.png or https://..."
              />
            </div>

            <div className="border-t border-hairline pt-4">
              <p className="mb-3 text-xs font-semibold text-ink">
                Internal Lab Contact Details (Private — visible only to you &amp; lab leadership)
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <FieldLabel htmlFor="prof-mobile">Mobile</FieldLabel>
                  <Input
                    id="prof-mobile"
                    value={form.mobile}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, mobile: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="prof-studentId">Student ID</FieldLabel>
                  <Input
                    id="prof-studentId"
                    value={form.studentId}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, studentId: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="prof-studentEmail">
                    University Email
                  </FieldLabel>
                  <Input
                    id="prof-studentEmail"
                    type="email"
                    value={form.studentEmail}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, studentEmail: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving} pill>
                <Save className="h-4 w-4" strokeWidth={1.75} />
                <span>{saving ? "Saving..." : "Save Profile"}</span>
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="flex flex-col items-center p-6 text-center">
            <span className="mb-4 text-xs font-medium text-inkMuted">
              Live Card Preview
            </span>
            <Avatar
              src={form.photoUrl}
              name={form.displayName || backendUser.email}
              size="lg"
            />
            <h2 className="mt-4 text-lg font-bold text-ink">
              {form.displayName || "Unnamed Researcher"}
            </h2>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accentTeal" />
              <span className="text-xs font-medium text-midTeal dark:text-accentTeal">
                {form.designation || backendUser.role}
              </span>
            </div>
            {form.affiliation && (
              <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-inkMuted">
                {form.affiliation}
              </p>
            )}
            <ResearcherSocialLogos
              links={{
                scholarLink: form.scholarLink,
                linkedinUrl: form.linkedinUrl,
                researchGateUrl: form.researchGateUrl,
              }}
              variant="icon"
              className="mt-3 justify-center"
            />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Badge tone="neutral">{backendUser.role}</Badge>
              {form.scholarLink && (
                <Badge tone="teal">
                  <GraduationCap className="h-3 w-3" strokeWidth={1.75} />
                  Scholar Linked
                </Badge>
              )}
            </div>
            <Link
              href={`/profile/${backendUser._id}`}
              className="mt-4 text-xs font-semibold text-midTeal hover:underline dark:text-accentTeal"
            >
              Open public profile page →
            </Link>
          </Card>
        </div>
      </div>
    </section>
  );
}
