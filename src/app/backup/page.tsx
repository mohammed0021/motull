"use client";

import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/translations";
import { toast } from "sonner";

export default function BackupPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [restoring, setRestoring] = useState(false);

  const downloadBackup = async () => {
    try {
      const res = await fetch("/api/backup");
      if (!res.ok) throw new Error();

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `motul-backup-${new Date().toISOString().slice(0, 10)}.db`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success(t("backupSuccess"));
    } catch {
      toast.error(t("error"));
    }
  };

  const restoreBackup = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      toast.error(t("selectFile"));
      return;
    }

    if (!confirm(t("confirmRestore"))) return;

    setRestoring(true);
    try {
      const formData = new FormData();
      formData.append("backup", file);

      const res = await fetch("/api/backup", {
        method: "POST",
        body: formData
      });

      if (!res.ok) throw new Error();
      toast.success(t("restoreSuccess"));
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch {
      toast.error(t("error"));
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">{t("backup")}</h2>

      <Card>
        <CardHeader>
          <CardTitle>{t("backupData")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">{t("backupDescription")}</p>
          <Button
            onClick={downloadBackup}
            className="bg-motul-red hover:bg-red-700"
          >
            {t("downloadBackup")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("restoreBackup")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">{t("restoreDescription")}</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".db"
            className="block w-full text-sm"
          />
          <Button
            onClick={restoreBackup}
            disabled={restoring}
            variant="destructive"
          >
            {restoring ? t("loading") : t("restore")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
