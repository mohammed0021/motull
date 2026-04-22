"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Search, FileText, Trash2 } from "lucide-react";
import { t } from "@/lib/translations";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface OilType {
  id: number;
  name: string;
  priceIQD: number;
}

interface Service {
  id: number;
  currentKilometers: number;
  nextKilometers: number;
  oilLevel: string;
  oilChangeDate: string;
  oilFilterChanged: boolean;
  serviceFeeIQD: number;
  totalPriceIQD: number;
  notes: string;
  car: {
    id: number;
    plateNumber: string;
    ownerName: string;
    phone: string;
    carModel: string;
    carColor: string;
  };
  oilType: OilType;
}

interface Settings {
  defaultServiceFeeIQD: number;
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("ckb-IQ");
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [oilTypes, setOilTypes] = useState<OilType[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form state
  const [plateNumber, setPlateNumber] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carColor, setCarColor] = useState("");
  const [oilTypeId, setOilTypeId] = useState<string>("");
  const [currentKM, setCurrentKM] = useState("");
  const [nextKM, setNextKM] = useState("");
  const [oilLevel, setOilLevel] = useState("full");
  const [oilFilterChanged, setOilFilterChanged] = useState("yes");
  const [oilChangeDate, setOilChangeDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [oilTypeSearch, setOilTypeSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/services?search=${encodeURIComponent(search)}`
      );
      const data = await res.json();
      setServices(data.services || []);
    } catch {
      toast.error(t("error"));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    Promise.all([
      fetch("/api/oil-types").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json())
    ]).then(([oilData, settingsData]) => {
      setOilTypes(oilData);
      setSettings(settingsData);
    });
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Auto-fill car info when plate number is entered
  const handlePlateBlur = async () => {
    if (!plateNumber) return;
    try {
      const res = await fetch(
        `/api/cars?search=${encodeURIComponent(plateNumber)}`
      );
      const data = await res.json();
      const match = data.cars?.find(
        (c: { plateNumber: string }) => c.plateNumber === plateNumber
      );
      if (match) {
        setOwnerName(match.ownerName || "");
        setPhone(match.phone || "");
        setCarModel(match.carModel || "");
        setCarColor(match.carColor || "");
      }
    } catch {
      /* ignore */
    }
  };

  const getSelectedOilType = () =>
    oilTypes.find((o) => o.id === parseInt(oilTypeId));

  const filteredOilTypes = oilTypes.filter((ot) =>
    ot.name.toLowerCase().includes(oilTypeSearch.toLowerCase())
  );

  const calculateTotal = () => {
    const oil = getSelectedOilType();
    if (!oil || !settings) return { iqd: 0 };
    return { iqd: oil.priceIQD + settings.defaultServiceFeeIQD };
  };

  const resetForm = () => {
    setPlateNumber("");
    setOwnerName("");
    setPhone("");
    setCarModel("");
    setCarColor("");
    setOilTypeId("");
    setCurrentKM("");
    setNextKM("");
    setOilLevel("full");
    setOilFilterChanged("yes");
    setOilChangeDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setOilTypeSearch("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plateNumber || !oilTypeId || !currentKM || !nextKM) {
      toast.error("تکایە هەموو خانەکان پڕبکەوە");
      return;
    }

    setSubmitting(true);
    const total = calculateTotal();

    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plateNumber,
          ownerName,
          phone,
          carModel,
          carColor,
          oilTypeId: parseInt(oilTypeId),
          currentKilometers: parseInt(currentKM),
          nextKilometers: parseInt(nextKM),
          oilLevel,
          oilChangeDate,
          oilFilterChanged: oilFilterChanged === "yes",
          serviceFeeIQD: settings?.defaultServiceFeeIQD || 0,
          totalPriceIQD: total.iqd,
          notes
        })
      });

      if (!res.ok) throw new Error();

      toast.success(t("savedSuccessfully"));
      setDialogOpen(false);
      resetForm();
      fetchServices();
    } catch {
      toast.error(t("error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("confirmDelete"))) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success(t("deletedSuccessfully"));
      fetchServices();
    } catch {
      toast.error(t("error"));
    }
  };

  const total = calculateTotal();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-motul-red"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("services")}</h2>
        <Button
          onClick={() => {
            resetForm();
            setDialogOpen(true);
          }}
          className="bg-motul-red hover:bg-red-700"
        >
          <Plus className="w-4 h-4 ml-2" />
          {t("addNewService")}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder={t("searchByPlate")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("allServices")}</CardTitle>
        </CardHeader>
        <CardContent>
          {services.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {t("noServicesYet")}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("plateNumber")}</TableHead>
                  <TableHead>{t("ownerName")}</TableHead>
                  <TableHead>{t("oilType")}</TableHead>
                  <TableHead>{t("currentKM")}</TableHead>
                  <TableHead>{t("nextKM")}</TableHead>
                  <TableHead>{t("filterChanged")}</TableHead>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("totalPrice")}</TableHead>
                  <TableHead>{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell className="font-medium">
                      {service.car.plateNumber}
                    </TableCell>
                    <TableCell>{service.car.ownerName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{service.oilType.name}</Badge>
                    </TableCell>
                    <TableCell>
                      {formatNumber(service.currentKilometers)}
                    </TableCell>
                    <TableCell>
                      {formatNumber(service.nextKilometers)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          service.oilFilterChanged ? "default" : "secondary"
                        }
                        className={
                          service.oilFilterChanged
                            ? "bg-green-100 text-green-800"
                            : ""
                        }
                      >
                        {service.oilFilterChanged ? t("yes") : t("no")}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(service.oilChangeDate)}</TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {formatNumber(service.totalPriceIQD)}
                      </span>{" "}
                      <span className="text-xs text-gray-500">IQD</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Link href={`/invoice/${service.id}`}>
                          <Button variant="outline" size="sm">
                            <FileText className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(service.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Service Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("addCarRecord")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Car Info Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-motul-red border-b pb-2">
                {t("carInfo")}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("plateNumber")} *</Label>
                  <Input
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    onBlur={handlePlateBlur}
                    placeholder="١٢ أ ٣٤٥٦٧"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("ownerName")}</Label>
                  <Input
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("phone")}</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("carModel")}</Label>
                  <Input
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("carColor")}</Label>
                  <Input
                    value={carColor}
                    onChange={(e) => setCarColor(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Service Info Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-motul-red border-b pb-2">
                {t("serviceInfo")}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("oilType")} *</Label>
                  <Input
                    value={oilTypeSearch}
                    onChange={(e) => setOilTypeSearch(e.target.value)}
                    placeholder="گەڕان بەناوی جۆری رۆن..."
                  />
                  <ScrollArea className="h-40 rounded-md border">
                    <div className="p-1 space-y-1">
                      {filteredOilTypes.map((ot) => {
                        const isSelected = oilTypeId === ot.id.toString();
                        return (
                          <button
                            key={ot.id}
                            type="button"
                            onClick={() => setOilTypeId(ot.id.toString())}
                            className={cn(
                              "w-full text-right px-3 py-2 rounded-md text-sm flex items-center justify-between transition-colors",
                              isSelected
                                ? "bg-motul-red text-white"
                                : "hover:bg-gray-100 text-foreground"
                            )}
                          >
                            <span>{ot.name}</span>
                            <span
                              className={cn(
                                "text-xs",
                                isSelected
                                  ? "text-white/90"
                                  : "text-muted-foreground"
                              )}
                            >
                              {formatNumber(ot.priceIQD)} IQD
                            </span>
                          </button>
                        );
                      })}
                      {filteredOilTypes.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                          جۆری رۆن نەدۆزرایەوە
                        </div>
                      ) : null}
                    </div>
                  </ScrollArea>
                </div>
                <div className="space-y-2">
                  <Label>{t("oilChangeDate")}</Label>
                  <Input
                    type="date"
                    value={oilChangeDate}
                    onChange={(e) => setOilChangeDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("currentKM")} *</Label>
                  <Input
                    type="number"
                    value={currentKM}
                    onChange={(e) => setCurrentKM(e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("nextKM")} *</Label>
                  <Input
                    type="number"
                    value={nextKM}
                    onChange={(e) => setNextKM(e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("oilLevel")}</Label>
                  <Select
                    value={oilLevel || null}
                    onValueChange={(value) => setOilLevel(value ?? "full")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">{t("full")}</SelectItem>
                      <SelectItem value="medium">{t("medium")}</SelectItem>
                      <SelectItem value="low">{t("low")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t("filterChanged")}</Label>
                  <RadioGroup
                    value={oilFilterChanged}
                    onValueChange={setOilFilterChanged}
                    className="flex gap-4 pt-2"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="yes" id="filter-yes" />
                      <Label htmlFor="filter-yes">{t("yes")}</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="no" id="filter-no" />
                      <Label htmlFor="filter-no">{t("no")}</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t("notes")}</Label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("notes")}
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="font-semibold text-motul-red border-b pb-2">
                {t("pricingInfo")}
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                {getSelectedOilType() && (
                  <>
                    <div className="flex justify-between">
                      <span>
                        {t("oilType")}: {getSelectedOilType()?.name}
                      </span>
                      <span>
                        {formatNumber(getSelectedOilType()?.priceIQD || 0)} IQD
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("serviceFee")}</span>
                      <span>
                        {formatNumber(settings?.defaultServiceFeeIQD || 0)} IQD
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                      <span>{t("totalPrice")}</span>
                      <span className="text-motul-red">
                        {formatNumber(total.iqd)} IQD
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-motul-red hover:bg-red-700 flex-1"
              >
                {submitting ? t("loading") : t("save")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                {t("cancel")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
