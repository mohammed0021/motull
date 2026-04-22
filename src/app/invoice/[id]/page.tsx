"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Printer } from "lucide-react";
import { t } from "@/lib/translations";

interface ServiceDetails {
  id: number;
  oilChangeDate: string;
  currentKilometers: number;
  nextKilometers: number;
  oilLevel: string;
  oilFilterChanged: boolean;
  serviceFeeIQD: number;
  totalPriceIQD: number;
  notes?: string;
  car: {
    plateNumber: string;
    ownerName?: string;
    phone?: string;
  };
  oilType: {
    name: string;
    priceIQD: number;
  };
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export default function InvoicePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [service, setService] = useState<ServiceDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;

    fetch(`/api/services/${params.id}`)
      .then((r) => r.json())
      .then((data) => setService(data))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-motul-red"></div>
      </div>
    );
  }

  if (!service) {
    return <div className="text-center py-10 text-red-600">{t("error")}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between no-print">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 ml-2" />
          {t("services")}
        </Button>
        <div className="flex gap-2">
          <Button
            onClick={() => window.print()}
            className="bg-motul-red hover:bg-red-700"
          >
            <Printer className="w-4 h-4 ml-2" />
            {t("printInvoice")}
          </Button>
        </div>
      </div>

      <Card className="max-w-3xl mx-auto print:shadow-none print:border-none">
        <CardContent className="p-8 space-y-6">
          <div className="text-center">
            <div className="flex justify-center">
              <Image
                src="/download.jpg"
                alt="MOTUL"
                width={170}
                height={45}
                className="h-11 w-auto"
                priority
              />
            </div>
            <p className="text-lg mt-1">{t("invoiceTitle")}</p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <p>
              <strong>{t("invoiceNumber")}:</strong> #{service.id}
            </p>
            <p>
              <strong>{t("date")}:</strong>{" "}
              {new Date(service.oilChangeDate).toLocaleDateString("ckb-IQ")}
            </p>
            <p>
              <strong>{t("plateNumber")}:</strong> {service.car.plateNumber}
            </p>
            <p>
              <strong>{t("ownerName")}:</strong> {service.car.ownerName || "-"}
            </p>
            <p>
              <strong>{t("phone")}:</strong> {service.car.phone || "-"}
            </p>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex justify-between">
              <span>
                {t("oilType")}: {service.oilType.name}
              </span>
              <span>{formatNumber(service.oilType.priceIQD)} IQD</span>
            </div>
            <div className="flex justify-between">
              <span>{t("serviceFee")}</span>
              <span>{formatNumber(service.serviceFeeIQD)} IQD</span>
            </div>
            <div className="flex justify-between">
              <span>{t("currentKM")}</span>
              <span>{formatNumber(service.currentKilometers)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("nextKM")}</span>
              <span>{formatNumber(service.nextKilometers)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("filterChanged")}</span>
              <span>{service.oilFilterChanged ? t("yes") : t("no")}</span>
            </div>
          </div>

          <Separator />

          <div className="flex justify-between items-center text-lg font-bold">
            <span>{t("totalPrice")}</span>
            <span className="text-motul-red">
              {formatNumber(service.totalPriceIQD)} IQD
            </span>
          </div>

          {service.notes ? (
            <div>
              <p className="font-medium mb-1">{t("notes")}</p>
              <p className="text-sm text-gray-700">{service.notes}</p>
            </div>
          ) : null}

          <p className="text-center text-sm text-gray-500 pt-6">
            {t("thankYou")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
