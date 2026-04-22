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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { t } from "@/lib/translations";

interface OilType {
  id: number;
  brand: string;
  name: string;
  priceIQD: number;
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

export default function OilTypesPage() {
  const [oilTypes, setOilTypes] = useState<OilType[]>([]);
  const [brandOptions, setBrandOptions] = useState<string[]>(["Motul"]);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("Motul");
  const [name, setName] = useState("");
  const [priceIQD, setPriceIQD] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  const fetchOilTypes = async () => {
    try {
      const res = await fetch("/api/oil-types");
      const data = await res.json();
      setOilTypes(data || []);
    } catch {
      toast.error(t("error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      fetchOilTypes(),
      fetch("/api/settings")
        .then((r) => r.json())
        .then((settings) => {
          const brands = (settings?.oilBrands || "Motul")
            .split(",")
            .map((item: string) => item.trim())
            .filter(Boolean);
          setBrandOptions(brands.length > 0 ? brands : ["Motul"]);
          setBrand(settings?.defaultOilBrand || brands[0] || "Motul");
        })
    ]);
  }, []);

  const resetForm = () => {
    setEditId(null);
    setBrand(brandOptions[0] || "Motul");
    setName("");
    setPriceIQD("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand || !name || !priceIQD) {
      toast.error("تکایە هەموو خانەکان پڕبکەوە");
      return;
    }

    const payload = {
      brand,
      name,
      priceIQD: Number(priceIQD)
    };

    try {
      const res = await fetch(
        editId ? `/api/oil-types/${editId}` : "/api/oil-types",
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );

      if (!res.ok) throw new Error();
      toast.success(t("savedSuccessfully"));
      resetForm();
      fetchOilTypes();
    } catch {
      toast.error(t("error"));
    }
  };

  const handleEdit = (oilType: OilType) => {
    setEditId(oilType.id);
    setBrand(oilType.brand);
    setName(oilType.name);
    setPriceIQD(String(oilType.priceIQD));
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("confirmDelete"))) return;
    try {
      const res = await fetch(`/api/oil-types/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success(t("deletedSuccessfully"));
      fetchOilTypes();
    } catch {
      toast.error(t("error"));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-motul-red"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">{t("manageOilTypes")}</h2>

      <Card>
        <CardHeader>
          <CardTitle>{editId ? t("editPrice") : t("addOilType")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-4 gap-3"
          >
            <div className="space-y-2">
              <Label>{t("brand")}</Label>
              <Select
                value={brand}
                onValueChange={(value) => setBrand(value || "Motul")}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("brand")} />
                </SelectTrigger>
                <SelectContent>
                  {brandOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("oilTypeName")}</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{t("priceIQD")}</Label>
              <Input
                type="number"
                value={priceIQD}
                onChange={(e) => setPriceIQD(e.target.value)}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button
                type="submit"
                className="bg-motul-red hover:bg-red-700 flex-1"
              >
                <Plus className="w-4 h-4 ml-1" />
                {t("save")}
              </Button>
              {editId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  {t("cancel")}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("oilTypes")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("brand")}</TableHead>
                <TableHead>{t("oilTypeName")}</TableHead>
                <TableHead>{t("priceIQD")}</TableHead>
                <TableHead>{t("actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {oilTypes.map((oilType) => (
                <TableRow key={oilType.id}>
                  <TableCell>{oilType.brand}</TableCell>
                  <TableCell className="font-medium">{oilType.name}</TableCell>
                  <TableCell>{formatNumber(oilType.priceIQD)} IQD</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(oilType)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(oilType.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
