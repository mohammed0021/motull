/**
 * Kurdish Sorani translations for the Motul Service Management System
 */

export const ku = {
  // App

  // Navigation
  dashboard: "داشبۆرد",
  services: "خزمەتگوزاریەکان",
  oilTypes: "جۆرەکانی رۆن",
  settings: "ڕێکخستنەکان",
  invoice: "وەسڵ",

  // Service Form
  addCarRecord: "زیادکردنی تۆماری خزمەتگوزاری",
  plateNumber: "ژمارەی پلاک",
  oilType: "جۆری رۆن",
  currentKilometers: "کیلۆمەتری ئێستا",
  nextKilometers: "کیلۆمەتری داهاتوو",
  oilLevel: "ئاستی رۆن",
  oilChangeDate: "بەرواری گۆڕینی رۆن",
  filterChanged: "فلتەر گۆڕدرا؟",
  notes: "تێبینیەکان",
  save: "پاشەکەوتکردن",
  cancel: "هەڵوەشاندنەوە",
  actions: "کردارەکان",
  printInvoice: "چاپکردنی وەسڵ",

  // Oil Level Options
  full: "پڕ",
  medium: "ناوەند",
  low: "نزم",

  // Yes/No
  yes: "بەڵێ",
  no: "نەخێر",

  // Table Headers
  currentKM: "KM ئێستا",
  nextKM: "KM داهاتوو",
  priceIQD: "نرخ (IQD)",
  serviceFee: "کرێی خزمەتگوزاری",
  totalPrice: "کۆی نرخ",

  // Search
  searchByPlate: "گەڕان بە ژمارەی پلاک",
  search: "گەڕان",

  // Invoice
  invoiceTitle: "وەسڵی خزمەتگوزاری",
  invoiceNumber: "ژمارەی وەسڵ",
  date: "بەروار",
  shopName: "ناوی فرۆشگا",
  thankYou: "سوپاس بۆ متمانەی ئێوە",

  // Oil Types Management
  manageOilTypes: "بەڕێوەبردنی جۆرەکانی رۆن",
  brand: "براند",
  oilTypeName: "ناوی جۆری رۆن",
  addOilType: "زیادکردنی جۆری رۆن",
  editPrice: "گۆڕینی نرخ",

  // Settings
  backupData: "پاشکەوتکردنی داتا",
  restoreBackup: "گەڕاندنەوەی پاشکەوت",
  backupSuccess: "پاشکەوت بەسەرکەوتووی ئەنجامدرا",
  restoreSuccess: "داتا بەسەرکەوتووی گەڕێنرایەوە",
  defaultServiceFee: "کرێی خزمەتگوزاری بنەڕەتی",
  oilBrands: "براندەکانی رۆن",
  defaultOilBrand: "براندی بنەڕەتی",
  brandListRequired: "تکایە لانیکەم یەک براند بنووسە",
  defaultBrandInvalid: "براندی بنەڕەتی دەبێت لە لیستی براندەکان بێت",
  shopSettings: "ڕێکخستنەکانی فرۆشگا",

  // Confirmations
  confirmDelete: "ئایا دڵنیایت لە سڕینەوە؟",
  confirmRestore:
    "ئایا دڵنیایت لە گەڕاندنەوەی پاشکەوت؟ هەموو داتای ئێستا دەگۆڕدرێت.",

  // Messages
  savedSuccessfully: "بەسەرکەوتووی پاشەکەوتکرا",
  deletedSuccessfully: "بەسەرکەوتووی سڕایەوە",
  error: "هەڵە ڕوویدا",
  loading: "چاوەڕوان بە...",

  // Additional Dashboard
  totalCars: "کۆی ئۆتۆمبێلەکان",
  totalServices: "کۆی خزمەتگوزاریەکان",
  monthlyRevenue: "داهاتی مانگانە",
  yearlyRevenue: "داهاتی ساڵانە",
  recentServices: "خزمەتگوزاری نوێیەکان",
  viewAll: "بینینی هەموو",
  noServicesYet: "هیچ خزمەتگوزاریەک تۆمار نەکراوە",
  ownerName: "ناوی خاوەن",
  backup: "پاشکەوت",
  phone: "ژمارەی مۆبایل",
  carModel: "مۆدێلی ئۆتۆمبێل",
  carColor: "ڕەنگی ئۆتۆمبێل",
  addNewService: "زیادکردنی خزمەتگوزاری نوێ",
  allServices: "هەموو خزمەتگوزاریەکان",
  downloadBackup: "داگرتنی پاشکەوت",
  backupDescription: "فایلی داتابەیس دادەگرێت بۆ پاشکەوت",
  restoreDescription: "فایلی پاشکەوت بارکردن بۆ گەڕاندنەوەی داتا",
  selectFile: "فایل هەڵبژێرە",
  restore: "گەڕاندنەوە",
  updateSettings: "نوێکردنەوەی ڕێکخستنەکان",
  carInfo: "زانیاری ئۆتۆمبێل",
  serviceInfo: "زانیاری خزمەتگوزاری",
  pricingInfo: "زانیاری نرخ"
};

export type TranslationKey = keyof typeof ku;

export function t(key: TranslationKey): string {
  return ku[key] || key;
}
