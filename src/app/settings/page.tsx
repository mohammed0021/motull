"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { t } from "@/lib/translations";
import { toast } from "sonner";

interface SettingsData {
  id: number;
  shopName: string;
  defaultServiceFeeIQD: number;
  oilBrands: string;
  defaultOilBrand: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [shopName, setShopName] = useState("Motul");
  const [serviceFeeIQD, setServiceFeeIQD] = useState("5000");
  const [oilBrands, setOilBrands] = useState("Motul");
  const [defaultOilBrand, setDefaultOilBrand] = useState("Motul");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings(data);
        setShopName(data.shopName || "Motul");
        setServiceFeeIQD(String(data.defaultServiceFeeIQD ?? 5000));
        setOilBrands(data.oilBrands || "Motul");
        setDefaultOilBrand(data.defaultOilBrand || "Motul");
      })
      .catch(() => toast.error(t("error")))
      .finally(() => setLoading(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();

    const brandOptions = oilBrands
      .split(",")
      .map((brand) => brand.trim())
      .filter(Boolean)
      .filter((brand, index, all) => all.indexOf(brand) === index);

    if (brandOptions.length === 0) {
      toast.error(t("brandListRequired"));
      return;
    }

    if (!brandOptions.includes(defaultOilBrand.trim())) {
      toast.error(t("defaultBrandInvalid"));
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName,
          defaultServiceFeeIQD: Number(serviceFeeIQD),
          oilBrands: brandOptions.join(", "),
          defaultOilBrand: defaultOilBrand.trim()
        })
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSettings(data);
      setOilBrands(data.oilBrands || "Motul");
      setDefaultOilBrand(data.defaultOilBrand || "Motul");
      toast.success(t("savedSuccessfully"));
    } catch {
      toast.error(t("error"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-motul-red"></div>
      </div>
    );
  }

  const brandOptions = oilBrands
    .split(",")
    .map((brand) => brand.trim())
    .filter(Boolean)
    .filter((brand, index, all) => all.indexOf(brand) === index);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">{t("shopSettings")}</h2>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4 max-w-xl">
            <div className="space-y-2">
              <Label>{t("shopName")}</Label>
              <Input
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("defaultServiceFee")} (IQD)</Label>
              <Input
                type="number"
                value={serviceFeeIQD}
                onChange={(e) => setServiceFeeIQD(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("oilBrands")}</Label>
              <Input
                value={oilBrands}
                onChange={(e) => setOilBrands(e.target.value)}
                placeholder="Motul, Castrol"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("defaultOilBrand")}</Label>
              <Select
                value={defaultOilBrand}
                onValueChange={(value) => setDefaultOilBrand(value || "Motul")}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("defaultOilBrand")} />
                </SelectTrigger>
                <SelectContent>
                  {brandOptions.map((brand) => (
                    <SelectItem key={brand} value={brand}>
                      {brand}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="bg-motul-red hover:bg-red-700"
            >
              {saving ? t("loading") : t("updateSettings")}
            </Button>
          </form>
        </CardContent>
      </Card>

      {settings && (
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-700 space-y-1">
            <p>
              {t("shopName")}: {settings.shopName}
            </p>
            <p>
              Service Fee:{" "}
              {settings.defaultServiceFeeIQD.toLocaleString("en-US")} IQD
            </p>
            <p>
              {t("oilBrands")}: {settings.oilBrands}
            </p>
            <p>
              {t("defaultOilBrand")}: {settings.defaultOilBrand}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
