"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { POST_STATUSES, POST_TYPES, type PostStatus, type PostType } from "@/lib/constants";
import type { FaqItem } from "@/lib/post-processor";
import { routePrefixForPostType } from "@/lib/routes";
import type { SchemaProductItem } from "@/lib/schema-jsonld";
import { normalizePostSlug } from "@/lib/slug";
import { SerpPreview } from "./serp-preview";
import { TipTapHtmlEditor } from "./tiptap-editor";

export interface PostEditorInitialData {
  id?: number;
  title: string;
  slug: string;
  postType: PostType;
  status: PostStatus;
  publishedAt: number | null;
  excerpt: string;
  contentHtml: string;
  categories: string[];
  featuredImageUrl: string;
  featuredImageAlt: string;
  youtubeVideoId: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  rating: string;
  verdictSummary: string;
  products: SchemaProductItem[];
  faqs: FaqItem[];
}

function unixToLocalDatetimeValue(unixSec: number | null): string {
  if (!unixSec) return "";
  const d = new Date(unixSec * 1000);
  const offsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function PostEditorForm({
  initialData,
  availableCategories,
}: {
  initialData?: Partial<PostEditorInitialData>;
  availableCategories: Array<{ id: number; name: string; slug: string }>;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);

  const [title, setTitle] = React.useState(initialData?.title || "");
  const [slug, setSlug] = React.useState(initialData?.slug || "");
  const [slugTouched, setSlugTouched] = React.useState(Boolean(initialData?.slug));
  const [postType, setPostType] = React.useState<PostType>(initialData?.postType || "roundup");
  const [status, setStatus] = React.useState<PostStatus>(initialData?.status || "draft");
  const [scheduledLocal, setScheduledLocal] = React.useState(
    unixToLocalDatetimeValue(initialData?.publishedAt ?? null)
  );
  const [excerpt, setExcerpt] = React.useState(initialData?.excerpt || "");
  const [contentHtml, setContentHtml] = React.useState(
    initialData?.contentHtml || "<h2>Overview</h2><p>Start writing your review…</p>"
  );
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(
    initialData?.categories || []
  );
  const [featuredImageUrl, setFeaturedImageUrl] = React.useState(
    initialData?.featuredImageUrl || ""
  );
  const [featuredImageAlt, setFeaturedImageAlt] = React.useState(
    initialData?.featuredImageAlt || ""
  );
  const [youtubeVideoId, setYoutubeVideoId] = React.useState(initialData?.youtubeVideoId || "");
  const [seoTitle, setSeoTitle] = React.useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = React.useState(initialData?.seoDescription || "");
  const [focusKeyword, setFocusKeyword] = React.useState(initialData?.focusKeyword || "");
  const [rating, setRating] = React.useState(initialData?.rating || "");
  const [verdictSummary, setVerdictSummary] = React.useState(initialData?.verdictSummary || "");
  const [products, setProducts] = React.useState<SchemaProductItem[]>(
    initialData?.products || []
  );
  const [faqs, setFaqs] = React.useState<FaqItem[]>(initialData?.faqs || []);
  const [saving, setSaving] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);

  const routePrefix = routePrefixForPostType(postType);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugTouched) {
      setSlug(normalizePostSlug(nextTitle, postType));
    }
  }

  function toggleCategory(catName: string) {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  }

  async function handleFeaturedUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", featuredImageAlt || title || file.name);

      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = (await res.json()) as {
        media?: { url: string };
        error?: { message?: string };
      };
      if (!res.ok || !data.media) {
        toast.error(data.error?.message || "Image upload failed.");
      } else {
        setFeaturedImageUrl(data.media.url);
        toast.success("Uploaded to Cloudflare R2.");
      }
    } catch {
      toast.error("Error uploading image.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSave(overrideStatus?: PostStatus) {
    const targetStatus = overrideStatus ?? status;
    if (!title.trim() || title.trim().length < 5) {
      toast.error("Title must be at least 5 characters.");
      return;
    }

    let publishedAtUnix: number | null = null;
    if (targetStatus === "scheduled") {
      if (!scheduledLocal) {
        toast.error("Select a schedule date and time first.");
        return;
      }
      publishedAtUnix = Math.floor(new Date(scheduledLocal).getTime() / 1000);
    } else if (scheduledLocal) {
      publishedAtUnix = Math.floor(new Date(scheduledLocal).getTime() / 1000);
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        postType,
        status: targetStatus,
        publishedAt: publishedAtUnix,
        excerpt: excerpt.trim() || null,
        contentHtml,
        categories: selectedCategories,
        featuredImageUrl: featuredImageUrl.trim() || null,
        featuredImageAlt: featuredImageAlt.trim() || null,
        youtubeVideoId: youtubeVideoId.trim() || null,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        focusKeyword: focusKeyword.trim() || null,
        rating: rating ? Number(rating) : null,
        verdictSummary: verdictSummary.trim() || null,
        products: products.filter((p) => p.asin.trim() && p.name.trim()),
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      };

      const endpoint = isEdit ? `/api/admin/posts/${initialData!.id}` : "/api/admin/posts";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        post?: { id: number };
        error?: { message?: string };
      };

      if (!res.ok || !data.post) {
        toast.error(data.error?.message || "Failed to save post.");
        setSaving(false);
        return;
      }

      setStatus(targetStatus);
      toast.success(isEdit ? "Post updated." : "Post created.");
      if (!isEdit) {
        router.push(`/admin/posts/${data.post.id}`);
      } else {
        router.refresh();
      }
    } catch {
      toast.error("Network error saving post.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Sticky Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            {isEdit ? "Edit Editorial Post" : "New Editorial Post"}
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            /{routePrefix}/{slug || "post-slug"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => handleSave("draft")}
          >
            Save Draft
          </Button>
          <Button type="button" disabled={saving} onClick={() => handleSave()}>
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving…" : isEdit ? "Update Post" : "Save Post"}</span>
          </Button>
        </div>
      </div>

      {/* 2-Column Workspace */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left Column: Content, Products & FAQs */}
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-1.5">
                <Label htmlFor="post-title">Article Title (H1)</Label>
                <Input
                  id="post-title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Best Espresso Machines Under $500 (2026 Tested)"
                  className="font-serif text-lg font-semibold"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="post-slug">Clean URL Slug</Label>
                  <Input
                    id="post-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    placeholder="espresso-machines-under-500"
                    className="font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-type">Article Archetype (Route Silo)</Label>
                  <select
                    id="post-type"
                    value={postType}
                    onChange={(e) => {
                      const nextType = e.target.value as PostType;
                      setPostType(nextType);
                      if (!slugTouched && title) {
                        setSlug(normalizePostSlug(title, nextType));
                      }
                    }}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {POST_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt} (/{routePrefixForPostType(pt)}/)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="post-excerpt">Editorial Summary / Excerpt</Label>
                <Textarea
                  id="post-excerpt"
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="1–2 sentence summary shown below H1 and on archive cards…"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Article Body (Visual TipTap + Raw HTML)</Label>
                <TipTapHtmlEditor value={contentHtml} onChange={setContentHtml} />
              </div>
            </CardContent>
          </Card>

          {/* Quick Verdict & Structured Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif text-lg">
                Quick Verdict & Structured Top Picks (JSON-LD + Cards)
              </CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setProducts((prev) => [
                    ...prev,
                    { asin: "", name: "", badge: "Best Overall", rating: 4.8, pros: [], cons: [] },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Product</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                <div className="space-y-1.5">
                  <Label>Quick Verdict Summary</Label>
                  <Textarea
                    rows={2}
                    value={verdictSummary}
                    onChange={(e) => setVerdictSummary(e.target.value)}
                    placeholder="The Breville Bambino Plus wins for most home baristas thanks to 3-second heat-up and PID stability…"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Review Score (1–5)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    placeholder="4.8"
                  />
                </div>
              </div>

              {products.map((prod, idx) => (
                <div key={idx} className="space-y-3 rounded-lg border border-border bg-card/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-primary">
                      Product #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => setProducts((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-destructive hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <Input
                      placeholder="ASIN (e.g. B07JVD78TT)"
                      value={prod.asin}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, asin: e.target.value.toUpperCase() } : item
                          )
                        )
                      }
                      className="font-mono text-xs"
                    />
                    <Input
                      placeholder="Product Name"
                      value={prod.name}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      className="sm:col-span-2"
                    />
                    <Input
                      placeholder="Badge (Best Overall)"
                      value={prod.badge || ""}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, badge: e.target.value } : item
                          )
                        )
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Textarea
                      rows={2}
                      placeholder="Pros (one per line)"
                      value={(prod.pros || []).join("\n")}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  pros: e.target.value
                                    .split("\n")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : item
                          )
                        )
                      }
                    />
                    <Textarea
                      rows={2}
                      placeholder="Cons / Trade-offs (one per line)"
                      value={(prod.cons || []).join("\n")}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  cons: e.target.value
                                    .split("\n")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : item
                          )
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Structured FAQs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif text-lg">FAQ Section (FAQPage Schema)</CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add FAQ</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="space-y-2 rounded-lg border border-border p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      placeholder="Question"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((f, i) => (i === idx ? { ...f, question: e.target.value } : f))
                        )
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <Textarea
                    rows={2}
                    placeholder="Concise, helpful answer…"
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((f, i) => (i === idx ? { ...f, answer: e.target.value } : f))
                      )
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Publishing, SEO SERP Preview, Media & YouTube */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-lg">Publishing & Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="post-status">Status</Label>
                <select
                  id="post-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PostStatus)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {POST_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="schedule-dt">Publish / Schedule Date & Time</Label>
                <Input
                  id="schedule-dt"
                  type="datetime-local"
                  value={scheduledLocal}
                  onChange={(e) => setScheduledLocal(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Categories</Label>
                <div className="flex flex-wrap gap-1.5">
                  {availableCategories.map((cat) => {
                    const active = selectedCategories.includes(cat.name);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.name)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-lg">SEO & SERP Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SerpPreview
                title={title}
                seoTitle={seoTitle}
                description={seoDescription || excerpt}
                slug={slug}
                routePrefix={routePrefix}
              />

              <div className="space-y-1.5">
                <Label>Focus Keyword</Label>
                <Input
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="best espresso machine under 500"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Custom SEO Title (≤ 60 chars)</Label>
                <Input
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Leave blank to use Article Title | BurrPick"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Meta Description (≤ 155 chars)</Label>
                <Textarea
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Summarize hands-on results and top pick…"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-lg">Media & YouTube Video</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Featured Image URL (R2 WebP)</Label>
                <Input
                  value={featuredImageUrl}
                  onChange={(e) => setFeaturedImageUrl(e.target.value)}
                  placeholder="https://media.burrpick.com/posts/..."
                />
              </div>

              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground hover:opacity-90">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingImage ? "Uploading to R2…" : "Upload WebP/Image to R2"}</span>
                  <input
                    type="file"
                    accept="image/webp,image/jpeg,image/png,image/avif"
                    onChange={handleFeaturedUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <Label>Featured Image Alt Text</Label>
                <Input
                  value={featuredImageAlt}
                  onChange={(e) => setFeaturedImageAlt(e.target.value)}
                  placeholder="Breville Bambino Plus pulling a double espresso shot"
                />
              </div>

              <div className="space-y-1.5">
                <Label>YouTube Video ID (for Review Embed + VideoObject Schema)</Label>
                <Input
                  value={youtubeVideoId}
                  onChange={(e) => setYoutubeVideoId(e.target.value)}
                  placeholder="e.g. dQw4w9WgXcQ"
                  className="font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

