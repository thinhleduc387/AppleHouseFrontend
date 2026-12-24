import React, { useEffect, useState } from "react";
import ProductSelectionModal from "../../../component/admin/flashSale/ProductSeletionModal";
import { formatVND } from "../../../utils/format.js";
import {
  creatNewFlashSale,
  EditFlashSale,
  getAdminAllProduct,
  getFlashSale,
  getProduct,
} from "../../../config/api.jsx";
import { FaTrash } from "react-icons/fa";
import FlashSaleInfo from "../../../component/admin/flashSale/FlashSaleInfo";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import NotFound from "../../Other/NotFound";
import { useTranslation } from "react-i18next";

const FlashSaleCreate = () => {
  const { t } = useTranslation("flashsale");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productList, setProductList] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [bulkDiscount, setBulkDiscount] = useState("");
  const [bulkLimit, setBulkLimit] = useState("");
  const [bulkQuantityLimit, setBulkQuantityLimit] = useState("");
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [flashSaleData, setFlashSaleData] = useState({
    prom_name: "",
    prom_banner: "",
    appliedProduct: [],
    eventType: "Flash sale",
    startTime: "",
    endTime: "",
    status: "",
    disable: "",
  });
  const navigate = useNavigate();
  const [displayProducts, setDisplayProducts] = useState([]);
  console.log("🚀 ~ FlashSaleCreate ~ displayProducts:", displayProducts);
  const [hasError, setHasError] = useState(false);
  const { id } = useParams();

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        setHasError(false);
        // Lấy dữ liệu flash sale
        const flashSale = await handleGetFlashSale();
        if (!flashSale) {
          setHasError(true);
          return;
        }

        // Lấy danh sách SPUs từ flashSale
        const spuIds = flashSale?.appliedProduct?.map(
          (product) => product.spuId
        );

        setSelectedProducts(spuIds || []);

        if (spuIds?.length > 0) {
          await handleGetAllSpu(spuIds);
        }

        setIsEdit(true);
      } else {
        setHasError(false);
      }
    };
    fetchData();
  }, [id]);

  const handleGetFlashSale = async () => {
    try {
      const response = await getFlashSale(id);
      const data = response.metadata || {};

      setFlashSaleData((prev) => ({
        ...prev,
        prom_name: data.prom_name || "",
        prom_banner: data.prom_banner || "",
        appliedProduct: data.appliedProduct || [],
        eventType: data.eventType || "Flash sale",
        startTime: data.startTime || "",
        endTime: data.endTime || "",
        status: data.status || "",
        disable: data.disable || "",
      }));

      return data;
    } catch (error) {
      console.error("Error fetching flash sale data:", error);
      setHasError(true);
      return null;
    }
  };

  const handleGetAllSpu = async (spuIds) => {
    try {
      const spuPromises = await getAdminAllProduct(spuIds);
      const spuResponses = spuPromises.metadata;

      const formattedProducts = spuResponses.map((product) => {
        const flashSaleProduct = flashSaleData.appliedProduct.find(
          (p) => p.spuId === product.spu_info._id
        );

        return {
          spuId: product.spu_info._id,
          productName: product.spu_info.product_name,
          productThumb: product.spu_info.product_thumb,
          sku_list: product.sku_list.map((sku) => {
            const flashSaleSku = flashSaleProduct?.sku_list.find(
              (fsSku) => fsSku.skuId === sku._id
            );

            return {
              skuId: sku._id,
              skuName: sku.sku_name,
              skuPrice: sku.sku_price,
              skuStock: sku.sku_stock,
              discountValue: flashSaleSku?.discountValue || "",
              maxDiscountValue: flashSaleSku?.maxDiscountValue || "",
              quantityLimit: flashSaleSku?.quantityLimit || "",
            };
          }),
        };
      });

      // Kết hợp dữ liệu cũ và dữ liệu mới
      setDisplayProducts((prev) => [...prev, ...formattedProducts]);
    } catch (error) {
      console.error("Error fetching SPUs:", error);
    }
  };

  const handleEdit = async () => {
    try {
      const response = await EditFlashSale(flashSaleData, id);
      console.log("🚀 ~ handleEdit ~ response:", response);
      toast.success(t("editor.toastUpdateSuccess"));
    } catch {
      toast.error(t("editor.toastError"));
    }
  };

  const validateTimeRange = (startTime, endTime) => {
    if (!startTime || !endTime) return true;
    console.log("Ngày thiếu");

    // Chuyển đổi thời gian sang đối tượng Date
    const utcStart = new Date(startTime);
    const utcEnd = new Date(endTime);

    // Chuyển đổi sang múi giờ GMT+7
    const start = new Date(utcStart.getTime() + 7 * 60 * 60 * 1000);
    const end = new Date(utcEnd.getTime() + 7 * 60 * 60 * 1000);

    console.log("🚀 ~ validateTimeRange ~ start:", start);
    console.log("🚀 ~ validateTimeRange ~ end:", end);

    // Kiểm tra ngày bắt đầu và ngày kết thúc có cùng ngày không
    if (
      start.getFullYear() !== end.getFullYear() ||
      start.getMonth() !== end.getMonth() ||
      start.getDate() !== end.getDate()
    ) {
      console.log("Không cùng ngày");
      return false; // Không cùng ngày
    }

    // Kiểm tra thứ tự thời gian: Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc
    if (start >= end) {
      console.log(
        "Kiểm tra thứ tự thời gian: Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc"
      );
      return false;
    }

    // Nếu vượt qua tất cả các kiểm tra, thời gian là hợp lệ
    return true;
  };

  const handleGetSKU = async (selectedProducts) => {
    try {
      const existingSpuIds = new Set(
        displayProducts.map((product) => product.spuId)
      );
      const newProducts = selectedProducts.filter(
        (product) => !existingSpuIds.has(product)
      );

      if (newProducts.length === 0) {
        console.log("No new products to fetch.");
        return;
      }

      const response = await getAdminAllProduct(newProducts);

      const newDisplayData = response.metadata.map((value) => ({
        spuId: value.spu_info._id,
        productName: value.spu_info.product_name,
        productThumb: value.spu_info.product_thumb,
        sku_list: value.sku_list.map((skuItem) => ({
          skuId: skuItem._id,
          skuName: skuItem.sku_name,
          skuPrice: skuItem.sku_price,
          skuStock: skuItem.sku_stock,
          discountValue: "",
          maxDiscountValue: "",
          discountType: "PERCENTAGE",
        })),
      }));

      const newFlashSaleData = response.metadata.map((value) => ({
        spuId: value.spu_info._id,
        sku_list: value.sku_list.map((skuItem) => ({
          skuId: skuItem._id,
          discountValue: "",
          maxDiscountValue: "",
          discountType: "PERCENTAGE",
        })),
      }));

      // Kết hợp dữ liệu cũ và dữ liệu mới
      setDisplayProducts((prev) => [...prev, ...newDisplayData]);
      setFlashSaleData((prev) => ({
        ...prev,
        appliedProduct: [...prev.appliedProduct, ...newFlashSaleData],
      }));
    } catch (error) {
      console.error("Error fetching SKUs:", error);
    }
  };

  const handleModalOpen = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleConfirmProducts = (products) => {
    setIsModalOpen(false);

    // Synchronize displayProducts with selectedProducts
    setDisplayProducts((prev) =>
      prev.filter((product) => products.includes(product.spuId))
    );

    // Synchronize flashSaleData with selectedProducts
    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct.filter((product) =>
        products.includes(product.spuId)
      ),
    }));

    // Fetch data for new products
    handleGetSKU(products);
  };

  const handleDeleteSKU = (spuId, skuId) => {
    setDisplayProducts((prev) =>
      prev
        .map((product) => {
          if (product.spuId === spuId) {
            return {
              ...product,
              sku_list: product.sku_list.filter((sku) => sku.skuId !== skuId),
            };
          }
          return product;
        })
        .filter((product) => product.sku_list.length > 0)
    );

    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct
        .map((product) => {
          if (product.spuId === spuId) {
            return {
              ...product,
              sku_list: product.sku_list.filter((sku) => sku.skuId !== skuId),
            };
          }
          return product;
        })
        .filter((product) => product.sku_list.length > 0),
    }));
  };
  const handleDeleteSPU = (spuId) => {
    // Remove SPU from displayProducts
    setDisplayProducts((prev) =>
      prev.filter((product) => product.spuId !== spuId)
    );

    // Remove SPU from flashSaleData
    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct.filter(
        (product) => product.spuId !== spuId
      ),
    }));

    // Remove SPU from selectedProducts
    setSelectedProducts((prev) => prev.filter((product) => product !== spuId));
  };

  const handleBulkUpdate = () => {
    setDisplayProducts((prev) =>
      prev.map((product) => ({
        ...product,
        sku_list: product.sku_list.map((sku) => {
          const stock = sku.skuStock || 0;
          const safeQuantity =
            bulkQuantityLimit !== ""
              ? Math.min(Number(bulkQuantityLimit), stock)
              : sku.quantityLimit;

          if (bulkQuantityLimit > stock) {
            toast.warning(t("editor.quantityExceedStock"));
          }

          return {
            ...sku,
            discountValue: bulkDiscount || sku.discountValue,
            maxDiscountValue: bulkLimit || sku.maxDiscountValue,
            quantityLimit: safeQuantity,
          };
        }),
      }))
    );

    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct.map((product) => {
        const displayProduct = displayProducts.find(
          (p) => p.spuId === product.spuId
        );

        return {
          ...product,
          sku_list: product.sku_list.map((sku) => {
            const displaySku = displayProduct?.sku_list.find(
              (s) => s.skuId === sku.skuId
            );

            const stock = displaySku?.skuStock || 0;
            const safeQuantity =
              bulkQuantityLimit !== ""
                ? Math.min(Number(bulkQuantityLimit), stock)
                : sku.quantityLimit;

            return {
              ...sku,
              discountValue: bulkDiscount || sku.discountValue,
              maxDiscountValue: bulkLimit || sku.maxDiscountValue,
              quantityLimit: safeQuantity,
            };
          }),
        };
      }),
    }));
  };
  const formatDiscountValue = (value) => {
    if (value === "" || value === null) return "";
    const num = Number(value);
    if (isNaN(num)) return "";
    return Math.min(100, Math.max(0, Number(num.toFixed(2))));
  };

  const handleUpdateDiscountValue = (spuId, skuId, updatedValue) => {
    const formattedValue = formatDiscountValue(updatedValue);

    setDisplayProducts((prev) =>
      prev.map((product) => {
        if (product.spuId === spuId) {
          return {
            ...product,
            sku_list: product.sku_list.map((item) =>
              item.skuId === skuId
                ? { ...item, discountValue: formattedValue }
                : item
            ),
          };
        }
        return product;
      })
    );

    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct.map((product) => {
        if (product.spuId === spuId) {
          return {
            ...product,
            sku_list: product.sku_list.map((item) =>
              item.skuId === skuId
                ? { ...item, discountValue: formattedValue }
                : item
            ),
          };
        }
        return product;
      }),
    }));
  };
  const handleUpdateMaxDiscountValue = (spuId, skuId, updatedValue) => {
    setDisplayProducts((prev) =>
      prev.map((product) => {
        if (product.spuId === spuId) {
          return {
            ...product,
            sku_list: product.sku_list.map((item) =>
              item.skuId === skuId
                ? { ...item, maxDiscountValue: updatedValue }
                : item
            ),
          };
        }
        return product;
      })
    );

    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct.map((product) => {
        if (product.spuId === spuId) {
          return {
            ...product,
            sku_list: product.sku_list.map((item) =>
              item.skuId === skuId
                ? { ...item, maxDiscountValue: updatedValue }
                : item
            ),
          };
        }
        return product;
      }),
    }));
  };
  const handleUpdateQuantityLimit = (spuId, skuId, updatedValue) => {
    setDisplayProducts((prev) =>
      prev.map((product) => {
        if (product.spuId === spuId) {
          return {
            ...product,
            sku_list: product.sku_list.map((sku) => {
              if (sku.skuId === skuId) {
                const stock = sku.skuStock || 0;
                const safeValue = Math.min(Number(updatedValue), stock);

                if (updatedValue > stock) {
                  toast.warning(t("editor.quantityExceedStock"));
                }

                return {
                  ...sku,
                  quantityLimit: safeValue,
                };
              }
              return sku;
            }),
          };
        }
        return product;
      })
    );

    setFlashSaleData((prev) => ({
      ...prev,
      appliedProduct: prev.appliedProduct.map((product) => {
        if (product.spuId === spuId) {
          return {
            ...product,
            sku_list: product.sku_list.map((sku) => {
              if (sku.skuId === skuId) {
                const displaySku = displayProducts
                  .find((p) => p.spuId === spuId)
                  ?.sku_list.find((s) => s.skuId === skuId);

                const stock = displaySku?.skuStock || 0;
                const safeValue = Math.min(Number(updatedValue), stock);

                return {
                  ...sku,
                  quantityLimit: safeValue,
                };
              }
              return sku;
            }),
          };
        }
        return product;
      }),
    }));
  };
  const handleConfirmDialog = () => {
    setIsConfirmDialogOpen(true);
  };

  const handleCancelDialog = () => {
    setIsCancelDialogOpen(true);
  };
  const handleConfirmAction = async () => {
    setIsConfirmDialogOpen(false);

    const { startTime, endTime } = flashSaleData || {};
    if (!startTime || !endTime || !validateTimeRange(startTime, endTime)) {
      toast.error(t("editor.invalidTime"));
      return;
    }

    if (!isEdit) {
      try {
        const response = await creatNewFlashSale(flashSaleData);

        toast.success(t("editor.toastCreateSuccess"));
        navigate("/admin/flash-sale"); // Quay về trang danh sách Flash Sale
      } catch (error) {
        toast.error(t("editor.toastError"));
      }
    } else {
      handleEdit();
      toast.success(t("editor.toastUpdateSuccess"));
      navigate("/admin/flash-sale"); // Quay về trang danh sách Flash Sale sau khi cập nhật
    }
  };

  const handleCancelAction = () => {
    setIsCancelDialogOpen(false);
    navigate("/admin/flash-sale");
  };
  const isAddProductEnabled =
    !!flashSaleData.startTime && !!flashSaleData.endTime;

  if (hasError) {
    return <NotFound />;
  }

  return (
    <div className="flex flex-col w-full p-6 md:p-10 theme-surface min-h-screen transition-colors duration-200">
      <div className="theme-card rounded-2xl border theme-border shadow p-6 mb-6">
        <p className="text-sm text-gray-500 dark:text-gray-300">
          {t("editor.pageSubtitle")}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
          {isEdit ? t("editor.pageTitleUpdate") : t("editor.pageTitleCreate")}
        </h1>
      </div>

      <FlashSaleInfo
        flashSaleData={flashSaleData}
        setFlashSaleData={setFlashSaleData}
      />

      <div className="theme-card rounded-2xl shadow-md border theme-border p-6">
        <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
          {t("editor.productsTitle")}
        </h2>
        <div className="flex justify-end items-center mb-4">
          <div className="flex gap-4">
            <input
              type="number"
              min={0}
              max={100}
              step="0.01"
              inputMode="decimal"
              placeholder={t("editor.bulkDiscount")}
              className="border rounded-md px-2 py-1 text-sm"
              value={bulkDiscount}
              onChange={(e) => setBulkDiscount(e.target.value)}
              onBlur={(e) =>
                setBulkDiscount(formatDiscountValue(e.target.value))
              }
            />
            <input
              type="number"
              placeholder={t("editor.bulkLimit")}
              className="border rounded-md px-2 py-1 text-sm theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
              onChange={(e) => setBulkLimit(e.target.value)}
            />
            <input
              type="number"
              placeholder={t("editor.bulkQuantity")}
              className="border rounded-md px-2 py-1 text-sm theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
              onChange={(e) => setBulkQuantityLimit(e.target.value)}
            />
            <button
              className="bg-mainColor hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
              onClick={handleBulkUpdate}
            >
              {t("editor.applyAll")}
            </button>
          </div>
        </div>
        <div>
          {displayProducts.map((product) => {
            // Tìm thông tin sản phẩm tương ứng trong flashSaleData
            const flashSaleProduct = flashSaleData.appliedProduct.find(
              (fsProduct) => fsProduct.spuId === product.spuId
            );

            // Nếu sản phẩm không tồn tại trong flashSaleData, bỏ qua sản phẩm này
            if (!flashSaleProduct) return null;

            return (
              <div key={product.spuId} className="mb-8">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={product.productThumb}
                      alt={product.productName}
                      className="w-12 h-12 rounded-md object-cover shadow-md"
                    />
                    <span className="font-semibold text-lg text-gray-900 tracking-wide leading-6 hover:text-mainColor transition-all duration-200">
                      {product.productName}
                    </span>
                  </div>
                  <button
                    className="text-red-500 hover:text-red-700 flex items-center gap-1 p-2 bg-gray-50 dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-gray-700 rounded-md shadow-sm transition-all duration-200"
                    onClick={() => handleDeleteSPU(product.spuId)}
                  >
                    <FaTrash />
                  </button>
                </div>
                <table className="w-full border rounded-md theme-border">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800 text-sm text-center text-gray-800 dark:text-gray-200">
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.variant")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.price")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.stock")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.discount")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.finalPrice")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.maxDiscount")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.quantityLimit")}
                      </th>
                      <th className="px-4 py-3 border-b theme-border">
                        {t("table.actions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900">
                    {/* Lọc chỉ những SKU có trong flashSaleProduct */}
                    {flashSaleProduct.sku_list.map((flashSaleSku) => {
                      // Tìm thông tin SKU tương ứng trong displayProducts
                      const displaySku = product.sku_list.find(
                        (sku) => sku.skuId === flashSaleSku.skuId
                      );

                      // Nếu SKU không tồn tại trong displayProducts, bỏ qua SKU này
                      if (!displaySku) return null;

                      return (
                        <tr
                          key={flashSaleSku.skuId}
                          className="text-sm text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                        >
                          <td className="px-4 py-3 border-b theme-border text-gray-900 dark:text-gray-100">
                            {displaySku.skuName}
                          </td>
                          <td className="px-4 py-3 border-b theme-border text-gray-700 dark:text-gray-200">
                            {formatVND(displaySku.skuPrice)}
                          </td>
                          <td className="px-4 py-3 border-b theme-border text-gray-700 dark:text-gray-200">
                            {displaySku.skuStock || "-"}
                          </td>
                          <td className="px-4 py-3 border-b theme-border">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={flashSaleSku?.discountValue || ""}
                              className="w-20 border rounded-md px-2 py-1 text-sm text-center theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                              onChange={(e) =>
                                handleUpdateDiscountValue(
                                  product.spuId,
                                  flashSaleSku.skuId,
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td className="px-4 py-3 border-b theme-border text-gray-700 dark:text-gray-200">
                            {flashSaleSku?.discountValue
                              ? formatVND(
                                  displaySku.skuPrice *
                                    (1 - flashSaleSku.discountValue / 100)
                                )
                              : formatVND(displaySku.skuPrice)}
                          </td>
                          <td className="px-4 py-3 border-b theme-border">
                            <input
                              type="number"
                              value={flashSaleSku?.maxDiscountValue || ""}
                              className="w-20 border rounded-md px-2 py-1 text-sm text-center theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                              onChange={(e) =>
                                handleUpdateMaxDiscountValue(
                                  product.spuId,
                                  flashSaleSku.skuId,
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td className="px-4 py-3 border-b theme-border">
                            <input
                              type="number"
                              min={0}
                              max={displaySku.skuStock || 0}
                              value={flashSaleSku?.quantityLimit || ""}
                              className="w-20 border rounded-md px-2 py-1 text-sm text-center theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                              onChange={(e) =>
                                handleUpdateQuantityLimit(
                                  product.spuId,
                                  flashSaleSku.skuId,
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td className="px-4 py-3 border-b theme-border text-center">
                            <button
                              className="text-red-500 hover:text-red-700"
                              onClick={() =>
                                handleDeleteSKU(
                                  product.spuId,
                                  flashSaleSku.skuId
                                )
                              }
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleModalOpen}
          className={`w-full py-2 rounded-md text-center font-medium ${
            isAddProductEnabled
              ? "border border-mainColor text-mainColor hover:bg-blue-50 dark:hover:bg-gray-800"
              : "border border-gray-300 dark:border-gray-700 text-gray-400 cursor-not-allowed"
          }`}
          disabled={!isAddProductEnabled}
        >
          + {t("editor.addProducts")}
        </button>
      </div>
      <div className="flex flex-row justify-end gap-6 mt-5">
        {/* Nút xác nhận */}
        <button
          onClick={handleConfirmDialog}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-md font-bold text-lg"
        >
          {t("editor.confirm")}
        </button>
        {/* Nút hủy */}
        <button
          onClick={handleCancelDialog}
          className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-md font-bold text-lg"
        >
          {t("editor.cancel")}
        </button>
      </div>

      {/* Dialog xác nhận */}
      {isConfirmDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center px-4">
          <div className="theme-card rounded-lg shadow-md p-6 w-full max-w-md border theme-border">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
              {t("editor.dialogConfirmTitle")}
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              {t("editor.dialogConfirmMessage")}
            </p>
            <div className="flex justify-end gap-4 mt-4">
              <button
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
                onClick={handleConfirmAction}
              >
                {t("editor.ok")}
              </button>
              <button
                className="bg-gray-200 hover:bg-gray-300 text-black dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 px-4 py-2 rounded-md border theme-border"
                onClick={() => setIsConfirmDialogOpen(false)}
              >
                {t("editor.back")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog hủy */}
      {isCancelDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center px-4">
          <div className="theme-card rounded-lg shadow-md p-6 w-full max-w-md border theme-border">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
              {t("editor.dialogCancelTitle")}
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              {t("editor.dialogCancelMessage")}
            </p>
            <div className="flex justify-end gap-4 mt-4">
              <button
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
                onClick={handleCancelAction}
              >
                {t("editor.ok")}
              </button>
              <button
                className="bg-gray-200 hover:bg-gray-300 text-black dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 px-4 py-2 rounded-md border theme-border"
                onClick={() => setIsCancelDialogOpen(false)}
              >
                {t("editor.back")}
              </button>
            </div>
          </div>
        </div>
      )}
      <ProductSelectionModal
        flashSaleData={flashSaleData}
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onConfirm={handleConfirmProducts}
        productList={productList}
        setProductList={setProductList}
        selectedProducts={selectedProducts}
        setSelectedProducts={setSelectedProducts}
      />
    </div>
  );
};

export default FlashSaleCreate;
