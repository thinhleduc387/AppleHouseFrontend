import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { getShopSetting, updateShopSetting } from "../../../config/api";

const BANK_OPTIONS_FALLBACK = [
  { value: "VCB", label: "Vietcombank (VCB)", code: "VCB", shortName: "VCB" },
  { value: "BIDV", label: "BIDV", code: "BIDV", shortName: "BIDV" },
  { value: "CTG", label: "VietinBank (CTG)", code: "CTG", shortName: "CTG" },
  { value: "ACB", label: "ACB", code: "ACB", shortName: "ACB" },
  { value: "TCB", label: "Techcombank (TCB)", code: "TCB", shortName: "TCB" },
  { value: "VPB", label: "VPBank (VPB)", code: "VPB", shortName: "VPB" },
  { value: "MB", label: "MB Bank (MB)", code: "MB", shortName: "MB" },
  { value: "STB", label: "Sacombank (STB)", code: "STB", shortName: "STB" },
  { value: "TPB", label: "TPBank (TPB)", code: "TPB", shortName: "TPB" },
  { value: "VIB", label: "VIB", code: "VIB", shortName: "VIB" },
];

const ShopSettingPage = () => {
  const { t } = useTranslation("profileAdmin");
  const [shopData, setShopData] = useState({
    shopName: "",
    address: "",
    hotline: "",
    email: "",
    website: "",
    taxCode: "",
    logoUrl: "",
    note: "",
    loyaltyPointRate: 0,
    productFilterMaxPrice: 50000000,
  });
  const [shopExtra, setShopExtra] = useState({});
  const [paymentInfo, setPaymentInfo] = useState({
    bankId: "",
    bankAccount: "",
    bankAccountName: "",
    bankTemplate: "compact2",
    bankAddInfoPrefix: "POS",
  });
  const [shopAddressParts, setShopAddressParts] = useState({
    province: "",
    district: "",
    ward: "",
    street: "",
  });
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [bankOptions, setBankOptions] = useState(BANK_OPTIONS_FALLBACK);
  const [bankLoading, setBankLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const normalizeShopState = (data = {}) => ({
    shopName: data.shopName || "",
    address: data.address || "",
    hotline: data.hotline || "",
    email: data.email || "",
    website: data.website || "",
    taxCode: data.taxCode || "",
    logoUrl: data.logoUrl || "",
    note: data.note || "",
    loyaltyPointRate:
      typeof data.loyaltyPointRate === "number" ? data.loyaltyPointRate : 0,
    productFilterMaxPrice:
      typeof data.productFilterMaxPrice === "number"
        ? data.productFilterMaxPrice
        : 50000000,
  });

  const normalizePaymentInfo = (data = {}) => {
    const payment = data?.extra?.payment || {};
    return {
      bankId: payment.bankId || "",
      bankAccount: payment.bankAccount || "",
      bankAccountName: payment.bankAccountName || "",
      bankTemplate: payment.bankTemplate || "compact2",
      bankAddInfoPrefix: payment.bankAddInfoPrefix || "POS",
    };
  };

  const fetchShopSetting = async () => {
    try {
      setLoading(true);
      const res = await getShopSetting();
      if (res.status === 200) {
        setShopData(normalizeShopState(res.metadata));
        setShopExtra(res.metadata?.extra || {});
        setPaymentInfo(normalizePaymentInfo(res.metadata));
      }
    } catch (error) {
      toast.error(t("fetchShopSettingFail"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShopSetting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchBanks = async () => {
      setBankLoading(true);
      try {
        const res = await axios.get("https://api.vietqr.io/v2/banks");
        const banks = Array.isArray(res.data?.data) ? res.data.data : [];
        if (!banks.length) {
          setBankOptions(BANK_OPTIONS_FALLBACK);
          return;
        }
        const options = banks
          .filter(
            (bank) =>
              bank &&
              (bank.transferSupported === undefined ||
                bank.transferSupported === 1)
          )
          .map((bank) => {
            const shortName =
              bank.shortName || bank.short_name || bank.code || "";
            const label = [shortName, bank.name].filter(Boolean).join(" - ");
            return {
              value: bank.bin || bank.code || shortName,
              label: label || shortName || bank.name || bank.bin || "",
              code: bank.code || "",
              shortName,
            };
          })
          .filter((option) => option.value && option.label);
        setBankOptions(options.length ? options : BANK_OPTIONS_FALLBACK);
      } catch (error) {
        setBankOptions(BANK_OPTIONS_FALLBACK);
        toast.error(t("bankListError"));
      } finally {
        setBankLoading(false);
      }
    };
    fetchBanks();
  }, [t]);

  useEffect(() => {
    if (!paymentInfo.bankId || !bankOptions.length) return;
    const matched = bankOptions.find(
      (bank) =>
        bank.value === paymentInfo.bankId ||
        bank.code === paymentInfo.bankId ||
        bank.shortName === paymentInfo.bankId
    );
    if (matched && matched.value !== paymentInfo.bankId) {
      setPaymentInfo((prev) => ({ ...prev, bankId: matched.value }));
    }
  }, [bankOptions, paymentInfo.bankId]);

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const res = await axios.get("https://provinces.open-api.vn/api/?depth=1");
        setProvinces(res.data);
      } catch (error) {
        toast.error(t("addressLoadError"));
      }
    };
    fetchProvinces();
  }, [t]);

  useEffect(() => {
    if (!shopData.address) {
      setShopAddressParts((prev) => ({ ...prev, street: "" }));
      return;
    }
    const [street, ward, district, province] = shopData.address
      .split(",")
      .map((s) => s.trim());
    setShopAddressParts({
      street: street || shopData.address,
      ward: ward || "",
      district: district || "",
      province: province || "",
    });
  }, [shopData.address]);

  useEffect(() => {
    if (!shopAddressParts.province) {
      setDistricts([]);
      setWards([]);
      setShopAddressParts((prev) => ({ ...prev, district: "", ward: "" }));
      return;
    }
    const provinceCode = provinces.find(
      (item) => item.name === shopAddressParts.province
    )?.code;
    if (!provinceCode) return;
    const fetchDistricts = async () => {
      try {
        const res = await axios.get(
          `https://provinces.open-api.vn/api/p/${provinceCode}?depth=2`
        );
        setDistricts(res.data.districts || []);
      } catch (error) {
        toast.error(t("addressLoadError"));
      }
    };
    fetchDistricts();
  }, [shopAddressParts.province, provinces, t]);

  useEffect(() => {
    if (!shopAddressParts.district) {
      setWards([]);
      setShopAddressParts((prev) => ({ ...prev, ward: "" }));
      return;
    }
    const districtCode = districts.find(
      (item) => item.name === shopAddressParts.district
    )?.code;
    if (!districtCode) return;
    const fetchWards = async () => {
      try {
        const res = await axios.get(
          `https://provinces.open-api.vn/api/d/${districtCode}?depth=2`
        );
        setWards(res.data.wards || []);
      } catch (error) {
        toast.error(t("addressLoadError"));
      }
    };
    fetchWards();
  }, [shopAddressParts.district, districts, t]);

  const handleShopInputChange = (e) => {
    const { name, value } = e.target;
    setShopData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressPartChange = (key, value) => {
    setShopAddressParts((prev) => ({ ...prev, [key]: value }));
  };

  const handlePaymentChange = (key, value) => {
    setPaymentInfo((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdateShopSetting = async () => {
    try {
      setSaving(true);
      const fullAddress = [
        shopAddressParts.street,
        shopAddressParts.ward,
        shopAddressParts.district,
        shopAddressParts.province,
      ]
        .filter(Boolean)
        .join(", ");
      const payload = {
        ...shopData,
        address: fullAddress || shopData.address,
        extra: {
          ...shopExtra,
          payment: paymentInfo,
        },
      };
      const res = await updateShopSetting(payload);
      if (res.status === 200) {
        toast.success(t("updateShopSettingSuccess"));
        setShopData(normalizeShopState(res.metadata));
        setShopExtra(res.metadata?.extra || {});
        setPaymentInfo(normalizePaymentInfo(res.metadata));
      } else {
        toast.error(t("updateShopSettingFail"));
      }
    } catch (error) {
      toast.error(t("updateShopSettingFail"));
    } finally {
      setSaving(false);
    }
  };

  const previewAmount = 10000;
  const previewNote = [paymentInfo.bankAddInfoPrefix, shopData.shopName]
    .filter(Boolean)
    .join(" ");
  const previewParams = new URLSearchParams();
  previewParams.set("amount", String(previewAmount));
  if (previewNote) {
    previewParams.set("addInfo", previewNote);
  }
  if (paymentInfo.bankAccountName) {
    previewParams.set("accountName", paymentInfo.bankAccountName);
  }
  const previewUrl =
    paymentInfo.bankId && paymentInfo.bankAccount
      ? `https://img.vietqr.io/image/${paymentInfo.bankId}-${paymentInfo.bankAccount}-${paymentInfo.bankTemplate}.png?${previewParams.toString()}`
      : null;

  return (
    <div className="min-h-screen p-6 theme-surface">
      <div className="flex justify-between theme-card border theme-border px-6 py-4 rounded-lg shadow-md items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {t("shopSettings")}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("shopSettingsHint")}
          </p>
        </div>
        {(loading || saving) && (
          <span className="text-xs font-semibold text-blue-600">{t("loading")}</span>
        )}
      </div>

      <div className="rounded-xl theme-card border theme-border shadow-md p-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-lg theme-muted border theme-border p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {t("generalInfo")}
              </h3>
              {shopData.logoUrl && (
                <img
                  src={shopData.logoUrl}
                  alt={t("logoPreview")}
                  className="h-10 w-10 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
                />
              )}
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("shopName")}
              </label>
              <input
                type="text"
                name="shopName"
                value={shopData.shopName}
                onChange={handleShopInputChange}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("logoUrl")}
              </label>
              <input
                type="text"
                name="logoUrl"
                value={shopData.logoUrl}
                onChange={handleShopInputChange}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("note")}
              </label>
              <textarea
                name="note"
                value={shopData.note}
                onChange={handleShopInputChange}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("loyaltyPointRate")}
              </label>
              <input
                type="number"
                name="loyaltyPointRate"
                value={shopData.loyaltyPointRate}
                min={0}
                step="0.0001"
                onChange={(e) =>
                  handleShopInputChange({
                    target: {
                      name: "loyaltyPointRate",
                      value: Number(e.target.value),
                    },
                  })
                }
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                placeholder="0.01"
              />
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                {t("loyaltyPointRateHint")}
              </p>
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("productFilterMaxPrice")}
              </label>
              <input
                type="number"
                name="productFilterMaxPrice"
                value={shopData.productFilterMaxPrice}
                min={0}
                step="1000"
                onChange={(e) =>
                  handleShopInputChange({
                    target: {
                      name: "productFilterMaxPrice",
                      value: Number(e.target.value),
                    },
                  })
                }
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                placeholder="50000000"
              />
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                {t("productFilterMaxPriceHint")}
              </p>
            </div>
          </div>

          <div className="rounded-lg theme-muted border theme-border p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              {t("contactInfo")}
            </h3>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("shopEmail")}
              </label>
              <input
                type="email"
                name="email"
                value={shopData.email}
                onChange={handleShopInputChange}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("hotline")}
                </label>
                <input
                  type="text"
                  name="hotline"
                  value={shopData.hotline}
                  onChange={handleShopInputChange}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("website")}
                </label>
                <input
                  type="text"
                  name="website"
                  value={shopData.website}
                  onChange={handleShopInputChange}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("taxCode")}
              </label>
              <input
                type="text"
                name="taxCode"
                value={shopData.taxCode}
                onChange={handleShopInputChange}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
              />
            </div>
          </div>

          <div className="rounded-lg theme-muted border theme-border p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              {t("paymentInfo", "Thông tin thanh toán")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("bankSelect", "Ngân hàng")}
                </label>
                <select
                  value={paymentInfo.bankId}
                  onChange={(e) => handlePaymentChange("bankId", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                  disabled={bankLoading}
                >
                  <option value="">
                    {bankLoading
                      ? t("bankLoading", "Đang tải ngân hàng...")
                      : t("bankSelectPlaceholder", "Chọn ngân hàng")}
                  </option>
                  {bankOptions.map((bank) => (
                    <option key={bank.value} value={bank.value}>
                      {bank.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("bankAccountNumber", "Số tài khoản")}
                </label>
                <input
                  type="text"
                  value={paymentInfo.bankAccount}
                  onChange={(e) => handlePaymentChange("bankAccount", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                  placeholder="0123456789"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("bankAccountName", "Chủ tài khoản")}
                </label>
                <input
                  type="text"
                  value={paymentInfo.bankAccountName}
                  onChange={(e) => handlePaymentChange("bankAccountName", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("bankNotePrefix", "Tiền tố nội dung")}
                </label>
                <input
                  type="text"
                  value={paymentInfo.bankAddInfoPrefix}
                  onChange={(e) => handlePaymentChange("bankAddInfoPrefix", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                  placeholder="POS"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("bankTemplate", "Mẫu QR")}
              </label>
              <select
                value={paymentInfo.bankTemplate}
                onChange={(e) => handlePaymentChange("bankTemplate", e.target.value)}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
              >
                <option value="compact2">compact2</option>
                <option value="compact">compact</option>
                <option value="qr_only">qr_only</option>
              </select>
            </div>
            <div className="rounded-lg border border-dashed border-blue-200 dark:border-blue-900/40 bg-white/60 dark:bg-gray-900/60 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                  {t("paymentPreview", "Xem trước QR")}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {t("paymentPreviewAmount", "Ví dụ")}: {previewAmount.toLocaleString("vi-VN")}₫
                </span>
              </div>
              {previewUrl ? (
                <div className="mt-3 flex justify-center">
                  <img
                    src={previewUrl}
                    alt={t("paymentPreviewAlt", "QR xem trước")}
                    className="h-40 w-40 rounded-lg border border-white/70 bg-white object-contain shadow-sm"
                    loading="lazy"
                  />
                </div>
              ) : (
                <p className="mt-3 text-xs text-amber-600 dark:text-amber-300">
                  {t("paymentPreviewMissing", "Nhập ngân hàng và số tài khoản để xem QR")}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg theme-muted border theme-border p-4 space-y-3 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {t("addressInfo")}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("province")}
                </label>
                <select
                  value={shopAddressParts.province}
                  onChange={(e) => handleAddressPartChange("province", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                >
                  <option value="">{t("provincePlaceholder")}</option>
                  {provinces.map((p) => (
                    <option key={p.code} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("district")}
                </label>
                <select
                  value={shopAddressParts.district}
                  onChange={(e) => handleAddressPartChange("district", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                  disabled={!shopAddressParts.province}
                >
                  <option value="">{t("districtPlaceholder")}</option>
                  {districts.map((d) => (
                    <option key={d.code} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("ward")}
                </label>
                <select
                  value={shopAddressParts.ward}
                  onChange={(e) => handleAddressPartChange("ward", e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                  disabled={!shopAddressParts.district}
                >
                  <option value="">{t("wardPlaceholder")}</option>
                  {wards.map((w) => (
                    <option key={w.code} value={w.name}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                {t("street")}
              </label>
              <input
                type="text"
                value={shopAddressParts.street}
                onChange={(e) => handleAddressPartChange("street", e.target.value)}
                className="mt-2 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/30"
                placeholder={t("streetPlaceholder")}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={handleUpdateShopSetting}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 transition disabled:opacity-60"
            disabled={saving || loading}
          >
            {t("updateShopSetting")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShopSettingPage;
