"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Car, Wrench, TrendingUp, DollarSign } from "lucide-react";
import { t } from "@/lib/translations";
import Link from "next/link";

interface DashboardData {
  totalCars: number;
  totalServices: number;
  monthlyServices: number;
  monthlyRevenueIQD: number;
  yearlyRevenueIQD: number;
  recentServices: Array<{
    id: number;
    currentKilometers: number;
    nextKilometers: number;
    oilChangeDate: string;
    totalPriceIQD: number;
    oilFilterChanged: boolean;
    car: { plateNumber: string; ownerName: string };
    oilType: { name: string };
  }>;
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("ckb-IQ");
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-motul-red"></div>
      </div>
    );
  }

  if (!data) {
    return <div className="text-center text-red-500 py-10">هەڵەیەک ڕوویدا</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t("totalCars")}
            </CardTitle>
            <Car className="h-5 w-5 text-motul-red" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatNumber(data.totalCars)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t("totalServices")}
            </CardTitle>
            <Wrench className="h-5 w-5 text-motul-red" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatNumber(data.totalServices)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t("monthlyRevenue")}
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-motul-red" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(data.monthlyRevenueIQD)}{" "}
              <span className="text-sm">IQD</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              {t("yearlyRevenue")}
            </CardTitle>
            <DollarSign className="h-5 w-5 text-motul-red" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(data.yearlyRevenueIQD)}{" "}
              <span className="text-sm">IQD</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Services Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t("recentServices")}</CardTitle>
          <Link
            href="/services"
            className="text-sm text-motul-red hover:underline"
          >
            {t("viewAll")} ←
          </Link>
        </CardHeader>
        <CardContent>
          {data.recentServices.length === 0 ? (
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
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("totalPrice")}</TableHead>
                  <TableHead>{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentServices.map((service) => (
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
                    <TableCell>{formatDate(service.oilChangeDate)}</TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {formatNumber(service.totalPriceIQD)}
                      </span>
                      <span className="text-xs text-gray-500 mr-1">IQD</span>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/invoice/${service.id}`}
                        className="text-motul-red hover:underline text-sm"
                      >
                        {t("invoice")}
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
