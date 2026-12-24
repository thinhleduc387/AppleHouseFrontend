import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getShopSetting } from "../../../config/api";

const PAGE_CONFIG = {
  generalTermsHtml: {
    title: "Điều kiện giao dịch chung",
    description:
      "Các điều khoản và điều kiện áp dụng cho mọi giao dịch và hoạt động trên cửa hàng.",
  },
  purchaseGuideHtml: {
    title: "Hướng dẫn mua hàng",
    description:
      "Các bước mua hàng, thanh toán và theo dõi đơn giản cho khách hàng.",
  },
  personalDataPolicyHtml: {
    title: "Chính sách xử lý dữ liệu cá nhân",
    description:
      "Cách chúng tôi thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn.",
  },
  commentRulesHtml: {
    title: "Quy định đăng bình luận",
    description:
      "Nguyên tắc đăng tải và duy trì bình luận để đảm bảo môi trường trao đổi lành mạnh.",
  },
};

const ContentPage = ({ fieldKey }) => {
  const pageConfig = useMemo(() => PAGE_CONFIG[fieldKey], [fieldKey]);
  const [htmlContent, setHtmlContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      if (!pageConfig) return;
      try {
        setLoading(true);
        const res = await getShopSetting();
        if (res.status === 200) {
          setHtmlContent(res.metadata?.[fieldKey] || "");
        } else {
          toast.error("Không tải được nội dung trang.");
        }
      } catch (error) {
        toast.error("Không tải được nội dung trang.");
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [fieldKey, pageConfig]);

  if (!pageConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white shadow-sm rounded-lg p-6 max-w-xl text-center">
          <p className="text-lg font-semibold text-gray-700">
            Trang nội dung chưa được cấu hình.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Vui lòng kiểm tra lại đường dẫn hoặc liên hệ quản trị viên.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg p-6 md:p-10">
        <div className="flex flex-col gap-3 mb-6">
          <div className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
            {pageConfig.title}
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            {pageConfig.title}
          </h1>
          <p className="text-gray-600">{pageConfig.description}</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3" />
          </div>
        ) : htmlContent ? (
          <div
            className="prose max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-blue-600"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        ) : (
          <p className="text-gray-500">Nội dung đang được cập nhật.</p>
        )}
      </div>
    </div>
  );
};

export const GeneralTermsPage = () => (
  <ContentPage fieldKey="generalTermsHtml" />
);
export const PurchaseGuidePage = () => (
  <ContentPage fieldKey="purchaseGuideHtml" />
);
export const PersonalDataPolicyPage = () => (
  <ContentPage fieldKey="personalDataPolicyHtml" />
);
export const CommentRulesPage = () => (
  <ContentPage fieldKey="commentRulesHtml" />
);

export default ContentPage;
