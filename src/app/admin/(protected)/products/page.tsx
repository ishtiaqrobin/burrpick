"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

interface ManualProductRow {
  asin: string;
  title: string;
  brand: string | null;
  imageUrl: string | null;
  ourRating: number | null;
  bestFor: string | null;
}

export default function AdminManualProductsPage() {
  const [items, setItems] = React.useState<ManualProductRow[]>([]);
  const [asin, setAsin] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [brand, setBrand] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [ourRating, setOurRating] = React.useState("4.8");
  const [bestFor, setBestFor] = React.useState("Best Overall");
  const [ourVerdict, setOurVerdict] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const loadProducts = React.useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = (await res.json()) as { products?: ManualProductRow[] };
      setItems(data.products || []);
    }
  }, []);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadProducts();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadProducts]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asin: asin.trim().toUpperCase(),
          title: title.trim(),
          brand: brand.trim() || null,
          imageUrl: imageUrl.trim() || null,
          ourRating: ourRating ? Number(ourRating) : null,
          bestFor: bestFor.trim() || null,
          ourVerdict: ourVerdict.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        toast.error(data.error?.message || "Failed to save product.");
      } else {
        toast.success("Product saved.");
        setAsin("");
        setTitle("");
        setBrand("");
        setImageUrl("");
        setOurVerdict("");
        await loadProducts();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(targetAsin: string) {
    await fetch(`/api/admin/products?asin=${encodeURIComponent(targetAsin)}`, {
      method: "DELETE",
    });
    toast.success("Deleted product.");
    await loadProducts();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Manual Product Catalog</h1>
        <p className="text-sm text-muted-foreground">
          Used when Amazon Creators API is disabled (CREATORS_API_ENABLED=false) — stores your own
          R2 photos, editorial scores, and verdicts without static scraped prices.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Add or Update ASIN</CardTitle>
          <CardDescription>Entering an existing ASIN updates its record.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label>ASIN (10 chars)</Label>
                <Input
                  required
                  value={asin}
                  onChange={(e) => setAsin(e.target.value.toUpperCase())}
                  placeholder="B07JVD78TT"
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Product Title</Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Breville Bambino Plus Espresso Machine"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Brand</Label>
                <Input
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Breville"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-1">
                <Label>Own R2 Image URL</Label>
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://media.burrpick.com/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Award / Best For</Label>
                <Input
                  value={bestFor}
                  onChange={(e) => setBestFor(e.target.value)}
                  placeholder="Best Overall Under $500"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Editorial Rating (1–5)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={ourRating}
                  onChange={(e) => setOurRating(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Editorial Verdict</Label>
              <Textarea
                rows={2}
                value={ourVerdict}
                onChange={(e) => setOurVerdict(e.target.value)}
                placeholder="Hands-on testing verdict…"
              />
            </div>

            <Button type="submit" disabled={saving}>
              <Plus className="h-4 w-4" />
              <span>{saving ? "Saving…" : "Save Product"}</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Saved Products ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border text-sm">
            {items.map((item) => (
              <div key={item.asin} className="flex items-center justify-between py-3">
                <div>
                  <span className="mr-2.5 rounded bg-secondary px-2 py-0.5 font-mono text-xs font-semibold">
                    {item.asin}
                  </span>
                  <span className="font-semibold">{item.title}</span>
                  {item.bestFor && (
                    <span className="ml-2 text-xs text-primary">· {item.bestFor}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item.asin)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
